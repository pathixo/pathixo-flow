import { boolean, index, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { clients } from './clients';

export const ingestionSources = pgTable(
  'ingestion_sources',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    clientId: uuid('client_id')
      .notNull()
      .references(() => clients.id, { onDelete: 'restrict' }),
    name: text('name').notNull(),
    sourceType: text('source_type').notNull(),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('ingestion_sources_client_idx').on(t.clientId)]
);

export const leads = pgTable(
  'leads',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    clientId: uuid('client_id')
      .notNull()
      .references(() => clients.id, { onDelete: 'restrict' }),
    sourceId: uuid('source_id').references(() => ingestionSources.id, {
      onDelete: 'set null',
    }),
    externalRef: text('external_ref'),
    name: text('name'),
    phoneE164: text('phone_e164'),
    email: text('email'),
    status: text('status').notNull().default('new'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('leads_client_phone_idx').on(t.clientId, t.phoneE164),
    index('leads_client_status_idx').on(t.clientId, t.status),
  ]
);

// Append-only compliance audit log (no unique constraint) preserving full opt-in / STOP opt-out history
export const consentRecords = pgTable(
  'consent_records',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    clientId: uuid('client_id')
      .notNull()
      .references(() => clients.id, { onDelete: 'restrict' }),
    leadId: uuid('lead_id').references(() => leads.id, {
      onDelete: 'set null',
    }),
    channel: text('channel').notNull(),
    recipientRef: text('recipient_ref').notNull(),
    status: text('status').notNull(),
    sourceEvent: text('source_event').notNull(),
    recordedAt: timestamp('recorded_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('consent_records_latest_lookup_idx').on(
      t.clientId,
      t.channel,
      t.recipientRef,
      t.recordedAt
    ),
  ]
);
