import {
  bigint,
  boolean,
  foreignKey,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { clients } from './clients';

export const rateCards = pgTable(
  'rate_cards',
  {
    id: text('id').notNull(),
    version: integer('version').notNull(),
    channel: text('channel').notNull(),
    provider: text('provider').notNull(),
    market: text('market').notNull(),
    messageCategory: text('message_category').notNull(),
    currency: text('currency').notNull(),
    unitPriceMicros: bigint('unit_price_micros', { mode: 'number' }).notNull(),
    perUnits: integer('per_units').notNull().default(1),
    effectiveFrom: timestamp('effective_from', {
      withTimezone: true,
    }).notNull(),
    effectiveTo: timestamp('effective_to', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.id, t.version], name: 'rate_cards_pk' }),
    index('rate_cards_lookup_idx').on(
      t.channel,
      t.provider,
      t.market,
      t.messageCategory,
      t.effectiveFrom,
      t.effectiveTo
    ),
  ]
);

export const usageEvents = pgTable(
  'usage_events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    clientId: uuid('client_id')
      .notNull()
      .references(() => clients.id, { onDelete: 'restrict' }),
    channel: text('channel').notNull(),
    provider: text('provider').notNull(),
    eventType: text('event_type').notNull(),
    recipientRef: text('recipient_ref').notNull(),
    market: text('market').notNull(),
    messageCategory: text('message_category').notNull(),
    units: integer('units').notNull().default(1),
    deliveryStatus: text('delivery_status').notNull(),
    billable: boolean('billable').notNull().default(true),
    rateCardId: text('rate_card_id'),
    rateCardVersion: integer('rate_card_version'),
    currency: text('currency'),
    unitPriceMicros: bigint('unit_price_micros', { mode: 'number' }).notNull().default(0),
    totalMicros: bigint('total_micros', { mode: 'number' }).notNull().default(0),
    idempotencyKey: text('idempotency_key').notNull(),
    correlationId: text('correlation_id').notNull(),
    occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull(),
    recordedAt: timestamp('recorded_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('usage_events_client_idempotency_uidx').on(t.clientId, t.idempotencyKey),
    index('usage_events_client_occurred_idx').on(t.clientId, t.occurredAt),
    index('usage_events_client_channel_occurred_idx').on(t.clientId, t.channel, t.occurredAt),
    foreignKey({
      columns: [t.rateCardId, t.rateCardVersion],
      foreignColumns: [rateCards.id, rateCards.version],
      name: 'usage_events_rate_card_fk',
    }),
  ]
);

export const costEntries = pgTable(
  'cost_entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    clientId: uuid('client_id')
      .notNull()
      .references(() => clients.id, { onDelete: 'restrict' }),
    periodStart: timestamp('period_start', { withTimezone: true }).notNull(),
    periodEnd: timestamp('period_end', { withTimezone: true }).notNull(),
    category: text('category').notNull(),
    currency: text('currency').notNull(),
    amountMicros: bigint('amount_micros', { mode: 'number' }).notNull(),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('cost_entries_client_period_idx').on(t.clientId, t.periodStart, t.periodEnd)]
);
