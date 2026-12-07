import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { computeLineTotalMicros } from './money';
import {
  channelSchema,
  messageCategorySchema,
  providerSchema,
  type Currency,
  type RateCardRegistry,
} from './rate-card';

export const deliveryStatusSchema = z.enum([
  'accepted',
  'sent',
  'delivered',
  'read',
  'failed',
  'rejected',
  'undelivered',
]);
export type DeliveryStatus = z.infer<typeof deliveryStatusSchema>;

const NON_BILLABLE_STATUSES = new Set<DeliveryStatus>(['failed', 'rejected', 'undelivered']);

export function isBillableStatus(status: DeliveryStatus): boolean {
  return !NON_BILLABLE_STATUSES.has(status);
}

export const usageEventInputSchema = z.object({
  clientId: z.string().min(1),
  channel: channelSchema,
  provider: providerSchema,
  eventType: z.string().min(1),
  recipientRef: z.string().min(1),
  market: z.string().min(1),
  messageCategory: messageCategorySchema,
  units: z.number().int().positive().default(1),
  deliveryStatus: deliveryStatusSchema,
  idempotencyKey: z.string().min(1),
  correlationId: z.string().min(1),
  occurredAt: z.string().datetime(),
});

export type UsageEventInput = z.input<typeof usageEventInputSchema>;

export interface RawUsageEvent extends z.infer<typeof usageEventInputSchema> {
  readonly id: string;
  readonly billable: boolean;
  readonly recordedAt: string;
}

export interface PricedUsageEvent extends RawUsageEvent {
  readonly rateCardId: string | null;
  readonly rateCardVersion: number | null;
  readonly currency: Currency | null;
  readonly unitPriceMicros: number;
  readonly totalMicros: number;
  readonly pricedAt: string;
}

export type RecordUsageResult =
  | { readonly status: 'recorded'; readonly event: RawUsageEvent }
  | { readonly status: 'duplicate'; readonly event: RawUsageEvent };

export type MeterUsageResult =
  | {
      readonly status: 'metered';
      readonly rawEvent: RawUsageEvent;
      readonly pricedEvent: PricedUsageEvent;
    }
  | {
      readonly status: 'duplicate';
      readonly rawEvent: RawUsageEvent;
      readonly pricedEvent: PricedUsageEvent | null;
    };

export interface UsageLedgerStore {
  recordUsageEvent(input: UsageEventInput): Promise<RecordUsageResult>;
  savePricedEvent(event: PricedUsageEvent): Promise<void>;
  getPricedEventByRawId(rawEventId: string): Promise<PricedUsageEvent | null>;
  listPricedEventsByClient(clientId: string): Promise<ReadonlyArray<PricedUsageEvent>>;
  listRawEventsByClient(clientId: string): Promise<ReadonlyArray<RawUsageEvent>>;
}

function buildTenantIdempotencyKey(clientId: string, idempotencyKey: string): string {
  return `${clientId}:${idempotencyKey}`;
}

export function priceUsageEvent(
  rawEvent: RawUsageEvent,
  registry: RateCardRegistry
): PricedUsageEvent {
  const pricedAt = new Date().toISOString();

  if (!rawEvent.billable) {
    return Object.freeze({
      ...rawEvent,
      rateCardId: null,
      rateCardVersion: null,
      currency: null,
      unitPriceMicros: 0,
      totalMicros: 0,
      pricedAt,
    });
  }

  const card = registry.resolveRate({
    channel: rawEvent.channel,
    provider: rawEvent.provider,
    market: rawEvent.market,
    messageCategory: rawEvent.messageCategory,
    occurredAt: rawEvent.occurredAt,
  });

  const totalMicros = computeLineTotalMicros(card.unitPriceMicros, rawEvent.units, card.perUnits);

  return Object.freeze({
    ...rawEvent,
    rateCardId: card.id,
    rateCardVersion: card.version,
    currency: card.currency,
    unitPriceMicros: card.unitPriceMicros,
    totalMicros,
    pricedAt,
  });
}

export class InMemoryUsageLedgerStore implements UsageLedgerStore {
  private readonly rawByTenantKey = new Map<string, RawUsageEvent>();
  private readonly pricedByRawId = new Map<string, PricedUsageEvent>();

  async recordUsageEvent(input: UsageEventInput): Promise<RecordUsageResult> {
    const parsed = usageEventInputSchema.parse(input);
    const tenantKey = buildTenantIdempotencyKey(parsed.clientId, parsed.idempotencyKey);

    const existing = this.rawByTenantKey.get(tenantKey);
    if (existing) {
      return { status: 'duplicate', event: existing };
    }

    const rawEvent: RawUsageEvent = Object.freeze({
      ...parsed,
      id: randomUUID(),
      billable: isBillableStatus(parsed.deliveryStatus),
      recordedAt: new Date().toISOString(),
    });

    this.rawByTenantKey.set(tenantKey, rawEvent);
    return { status: 'recorded', event: rawEvent };
  }

  async savePricedEvent(event: PricedUsageEvent): Promise<void> {
    if (!this.pricedByRawId.has(event.id)) {
      this.pricedByRawId.set(event.id, Object.freeze({ ...event }));
    }
  }

  async getPricedEventByRawId(rawEventId: string): Promise<PricedUsageEvent | null> {
    return this.pricedByRawId.get(rawEventId) ?? null;
  }

  async listRawEventsByClient(clientId: string): Promise<ReadonlyArray<RawUsageEvent>> {
    return [...this.rawByTenantKey.values()].filter((e) => e.clientId === clientId);
  }

  async listPricedEventsByClient(clientId: string): Promise<ReadonlyArray<PricedUsageEvent>> {
    return [...this.pricedByRawId.values()].filter((e) => e.clientId === clientId);
  }
}

export async function meterUsage(
  store: UsageLedgerStore,
  input: UsageEventInput,
  registry: RateCardRegistry
): Promise<MeterUsageResult> {
  const recorded = await store.recordUsageEvent(input);

  if (recorded.status === 'duplicate') {
    const existingPriced = await store.getPricedEventByRawId(recorded.event.id);
    return {
      status: 'duplicate',
      rawEvent: recorded.event,
      pricedEvent: existingPriced,
    };
  }

  const pricedEvent = priceUsageEvent(recorded.event, registry);
  await store.savePricedEvent(pricedEvent);

  return {
    status: 'metered',
    rawEvent: recorded.event,
    pricedEvent,
  };
}
