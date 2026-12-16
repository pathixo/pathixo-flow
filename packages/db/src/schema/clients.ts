import { bigint, index, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const clients = pgTable('clients', {
  id: uuid('id').primaryKey().defaultRandom(),
  legalName: text('legal_name').notNull(),
  status: text('status').notNull().default('active'),
  currency: text('currency').notNull().default('INR'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const clientDeployments = pgTable(
  'client_deployments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    clientId: uuid('client_id')
      .notNull()
      .references(() => clients.id, { onDelete: 'restrict' }),
    environment: text('environment').notNull().default('production'),
    deploymentMode: text('deployment_mode').notNull().default('isolated'),
    status: text('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('client_deployments_client_idx').on(t.clientId)]
);

export const contracts = pgTable(
  'contracts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    clientId: uuid('client_id')
      .notNull()
      .references(() => clients.id, { onDelete: 'restrict' }),
    fixedMonthlyFeeMicros: bigint('fixed_monthly_fee_micros', {
      mode: 'number',
    }).notNull(),
    // Nullable to stay aligned with open commercial wallet-policy decisions
    prepaidBalanceMicros: bigint('prepaid_balance_micros', { mode: 'number' }),
    quotaLimits: jsonb('quota_limits').$type<Record<string, unknown>>().notNull().default({}),
    startDate: timestamp('start_date', { withTimezone: true }).notNull(),
    endDate: timestamp('end_date', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('contracts_client_idx').on(t.clientId)]
);
