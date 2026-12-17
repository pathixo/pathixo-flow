import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { describe, expect, it } from 'vitest';
import {
  applyMigrations,
  clientDeployments,
  clients,
  consentRecords,
  contracts,
  costEntries,
  createDbPool,
  ingestionSources,
  jobs,
  leads,
  messageRecords,
  pingDb,
  rateCards,
  usageEvents,
  workflowDefinitions,
  workflowExecutions,
} from '../index';

const migrationsFolder = resolve(dirname(fileURLToPath(import.meta.url)), '../../migrations');
const databaseUrl = process.env.DATABASE_URL;

describe('@pathixo/db schema invariants', () => {
  it('enforces client_id scoping, bigint micros, composite rate_cards PK, and append-only consent_records', () => {
    const tenantTables = [
      clientDeployments,
      contracts,
      usageEvents,
      costEntries,
      workflowDefinitions,
      workflowExecutions,
      jobs,
      messageRecords,
      ingestionSources,
      leads,
      consentRecords,
    ];

    for (const table of tenantTables) {
      const cfg = getTableConfig(table);
      const clientCol = cfg.columns.find((c) => c.name === 'client_id');
      expect(clientCol, `${cfg.name} must have client_id`).toBeDefined();
      expect(clientCol?.notNull, `${cfg.name}.client_id must be NOT NULL`).toBe(true);
    }

    expect(clients).toBeDefined();

    // rate_cards composite primary key (id, version)
    const rateCardsCfg = getTableConfig(rateCards);
    expect(rateCardsCfg.primaryKeys).toHaveLength(1);
    expect(rateCardsCfg.primaryKeys[0]?.columns.map((c) => c.name)).toEqual(['id', 'version']);

    // contracts.prepaid_balance_micros is nullable & bigint
    const contractsCfg = getTableConfig(contracts);
    const prepaidCol = contractsCfg.columns.find((c) => c.name === 'prepaid_balance_micros');
    expect(prepaidCol?.dataType).toBe('number');
    expect(prepaidCol?.notNull).toBe(false);

    // consent_records is append-only (no unique indexes)
    const consentCfg = getTableConfig(consentRecords);
    expect(consentCfg.indexes.some((idx) => idx.config.unique)).toBe(false);
  });

  it.skipIf(!databaseUrl)(
    'applies Drizzle migrations cleanly against disposable PostgreSQL',
    async () => {
      const { pool, db } = createDbPool(databaseUrl!);
      try {
        await applyMigrations(db, migrationsFolder);
        expect(await pingDb(db)).toBe(true);
      } finally {
        await pool.end();
      }
    }
  );
});
