import type { PricedUsageEvent, UsageLedgerStore } from './ledger';
import { formatMicrosToDecimal } from './money';
import type { BillingChannel, Currency } from './rate-card';

export interface ExportUsageQuery {
  readonly clientId: string;
  readonly channel?: BillingChannel;
  readonly from: string;
  readonly to: string;
}

export interface UsageExportSummary {
  readonly clientId: string;
  readonly totalEvents: number;
  readonly billableCount: number;
  readonly nonBillableCount: number;
  readonly totalsByCurrency: Partial<Record<Currency, string>>;
  readonly events: ReadonlyArray<PricedUsageEvent>;
}

const FORMULA_PREFIX_PATTERN = /^[=+\-@]/;

function sanitizeCsvCell(value: string): string {
  const neutralized = FORMULA_PREFIX_PATTERN.test(value) ? `'${value}` : value;
  const escaped = neutralized.replaceAll('"', '""');
  return `"${escaped}"`;
}

export async function exportUsageEvents(
  store: UsageLedgerStore,
  query: ExportUsageQuery
): Promise<UsageExportSummary> {
  const fromMs = Date.parse(query.from);
  const toMs = Date.parse(query.to);

  const allEvents = await store.listPricedEventsByClient(query.clientId);
  const filtered = allEvents.filter((event) => {
    if (query.channel && event.channel !== query.channel) {
      return false;
    }
    const occurredMs = Date.parse(event.occurredAt);
    return occurredMs >= fromMs && occurredMs <= toMs;
  });

  let billableCount = 0;
  let nonBillableCount = 0;
  const microTotals: Partial<Record<Currency, number>> = {};

  for (const event of filtered) {
    if (event.billable) {
      billableCount += 1;
      if (event.currency) {
        microTotals[event.currency] = (microTotals[event.currency] ?? 0) + event.totalMicros;
      }
    } else {
      nonBillableCount += 1;
    }
  }

  const totalsByCurrency: Partial<Record<Currency, string>> = {};
  for (const [currency, micros] of Object.entries(microTotals) as Array<[Currency, number]>) {
    totalsByCurrency[currency] = formatMicrosToDecimal(micros);
  }

  return {
    clientId: query.clientId,
    totalEvents: filtered.length,
    billableCount,
    nonBillableCount,
    totalsByCurrency,
    events: filtered,
  };
}

export function formatUsageExportCsv(summary: UsageExportSummary): string {
  const headers = [
    'id',
    'clientId',
    'channel',
    'provider',
    'eventType',
    'recipientRef',
    'market',
    'messageCategory',
    'units',
    'deliveryStatus',
    'billable',
    'currency',
    'unitPrice',
    'totalAmount',
    'rateCardId',
    'rateCardVersion',
    'idempotencyKey',
    'correlationId',
    'occurredAt',
  ];

  const rows = summary.events.map((e) =>
    [
      e.id,
      e.clientId,
      e.channel,
      e.provider,
      e.eventType,
      e.recipientRef,
      e.market,
      e.messageCategory,
      String(e.units),
      e.deliveryStatus,
      String(e.billable),
      e.currency ?? '',
      formatMicrosToDecimal(e.unitPriceMicros),
      formatMicrosToDecimal(e.totalMicros),
      e.rateCardId ?? '',
      e.rateCardVersion !== null ? String(e.rateCardVersion) : '',
      e.idempotencyKey,
      e.correlationId,
      e.occurredAt,
    ]
      .map(sanitizeCsvCell)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}
