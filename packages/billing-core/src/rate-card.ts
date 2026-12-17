import { z } from 'zod';
import { parseDecimalToMicros } from './money';

export const currencySchema = z.enum(['INR', 'USD']);
export type Currency = z.infer<typeof currencySchema>;

export const channelSchema = z.enum(['whatsapp', 'email']);
export type BillingChannel = z.infer<typeof channelSchema>;

export const providerSchema = z.enum(['meta_cloud', 'ses', 'resend']);
export type BillingProvider = z.infer<typeof providerSchema>;

export const messageCategorySchema = z.enum([
  'marketing',
  'utility',
  'authentication',
  'service',
  'transactional',
]);
export type MessageCategory = z.infer<typeof messageCategorySchema>;

export const rateCardSchema = z.object({
  id: z.string().min(1),
  version: z.number().int().positive(),
  channel: channelSchema,
  provider: providerSchema,
  market: z.string().min(1),
  messageCategory: messageCategorySchema,
  currency: currencySchema,
  unitPriceDecimal: z.string().regex(/^\d+(?:\.\d{1,6})?$/),
  perUnits: z.number().int().positive().default(1),
  effectiveFrom: z.string().datetime(),
  effectiveTo: z.string().datetime().nullable().default(null),
});

export type RateCardInput = z.input<typeof rateCardSchema>;

export interface RateCard extends z.infer<typeof rateCardSchema> {
  readonly unitPriceMicros: number;
}

export class RateCardNotFoundError extends Error {
  constructor(query: RateLookupQuery) {
    super(
      `No effective rate card found for ${query.channel}/${query.provider}/${query.market}/${query.messageCategory} at ${query.occurredAt}`
    );
    this.name = 'RateCardNotFoundError';
  }
}

export class RateCardOverlapError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RateCardOverlapError';
  }
}

export interface RateLookupQuery {
  readonly channel: BillingChannel;
  readonly provider: BillingProvider;
  readonly market: string;
  readonly messageCategory: MessageCategory;
  readonly occurredAt: string;
}

function windowsOverlap(
  aStartMs: number,
  aEndMs: number | null,
  bStartMs: number,
  bEndMs: number | null
): boolean {
  const aEnd = aEndMs ?? Number.POSITIVE_INFINITY;
  const bEnd = bEndMs ?? Number.POSITIVE_INFINITY;
  return aStartMs < bEnd && bStartMs < aEnd;
}

export class RateCardRegistry {
  private readonly cards: RateCard[] = [];

  register(input: RateCardInput): RateCard {
    const parsed = rateCardSchema.parse(input);
    const startMs = Date.parse(parsed.effectiveFrom);
    const endMs = parsed.effectiveTo ? Date.parse(parsed.effectiveTo) : null;

    if (endMs !== null && endMs <= startMs) {
      throw new RateCardOverlapError(
        `Rate card ${parsed.id} v${parsed.version} has effectiveTo <= effectiveFrom.`
      );
    }

    for (const existing of this.cards) {
      if (existing.id === parsed.id && existing.version === parsed.version) {
        throw new RateCardOverlapError(`Duplicate rate card (${parsed.id}, v${parsed.version}).`);
      }

      const sameTuple =
        existing.channel === parsed.channel &&
        existing.provider === parsed.provider &&
        existing.market === parsed.market &&
        existing.messageCategory === parsed.messageCategory;

      if (sameTuple) {
        const exStart = Date.parse(existing.effectiveFrom);
        const exEnd = existing.effectiveTo ? Date.parse(existing.effectiveTo) : null;
        if (windowsOverlap(startMs, endMs, exStart, exEnd)) {
          throw new RateCardOverlapError(
            `Rate card ${parsed.id} v${parsed.version} overlaps existing card ${existing.id} v${existing.version} for ${parsed.channel}/${parsed.provider}/${parsed.market}/${parsed.messageCategory}.`
          );
        }
      }
    }

    const card: RateCard = Object.freeze({
      ...parsed,
      unitPriceMicros: parseDecimalToMicros(parsed.unitPriceDecimal),
    });

    this.cards.push(card);
    return card;
  }

  resolveRate(query: RateLookupQuery): RateCard {
    const targetMs = Date.parse(query.occurredAt);
    if (!Number.isFinite(targetMs)) {
      throw new Error(`Invalid occurredAt timestamp: ${query.occurredAt}`);
    }

    const matches = this.cards.filter((card) => {
      if (
        card.channel !== query.channel ||
        card.provider !== query.provider ||
        card.market !== query.market ||
        card.messageCategory !== query.messageCategory
      ) {
        return false;
      }
      const startMs = Date.parse(card.effectiveFrom);
      const endMs = card.effectiveTo ? Date.parse(card.effectiveTo) : Number.POSITIVE_INFINITY;
      return startMs <= targetMs && targetMs < endMs;
    });

    if (matches.length === 0) {
      throw new RateCardNotFoundError(query);
    }

    matches.sort((a, b) => {
      const startDiff = Date.parse(b.effectiveFrom) - Date.parse(a.effectiveFrom);
      return startDiff !== 0 ? startDiff : b.version - a.version;
    });

    return matches[0]!;
  }

  listAll(): ReadonlyArray<RateCard> {
    return [...this.cards];
  }
}
