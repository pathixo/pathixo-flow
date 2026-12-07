import { describe, expect, it } from 'vitest';
import {
  InMemoryUsageLedgerStore,
  MICRO_SCALE,
  RateCardNotFoundError,
  RateCardOverlapError,
  RateCardRegistry,
  computeLineTotalMicros,
  evaluateQuota,
  exportUsageEvents,
  formatMicrosToDecimal,
  formatUsageExportCsv,
  meterUsage,
  parseDecimalToMicros,
  priceUsageEvent,
  type QuotaEvaluation,
} from '../index';

function buildFixtureRegistry(): RateCardRegistry {
  const registry = new RateCardRegistry();
  registry.register({
    id: 'rc-wa-in-mkt',
    version: 1,
    channel: 'whatsapp',
    provider: 'meta_cloud',
    market: 'IN',
    messageCategory: 'marketing',
    currency: 'INR',
    unitPriceDecimal: '0.8500',
    perUnits: 1,
    effectiveFrom: '2026-11-01T00:00:00.000Z',
    effectiveTo: '2026-12-01T00:00:00.000Z',
  });
  registry.register({
    id: 'rc-wa-in-mkt',
    version: 2,
    channel: 'whatsapp',
    provider: 'meta_cloud',
    market: 'IN',
    messageCategory: 'marketing',
    currency: 'INR',
    unitPriceDecimal: '0.9000',
    perUnits: 1,
    effectiveFrom: '2026-12-01T00:00:00.000Z',
    effectiveTo: null,
  });
  registry.register({
    id: 'rc-em-ses-tx',
    version: 1,
    channel: 'email',
    provider: 'ses',
    market: 'GLOBAL',
    messageCategory: 'transactional',
    currency: 'USD',
    unitPriceDecimal: '0.0500',
    perUnits: 1000,
    effectiveFrom: '2026-11-01T00:00:00.000Z',
    effectiveTo: null,
  });
  return registry;
}

describe('@pathixo/billing-core', () => {
  it('computes 6-decimal micro-unit money math with zero float drift', () => {
    expect(MICRO_SCALE).toBe(1_000_000);
    const waUnit = parseDecimalToMicros('0.8500');
    expect(waUnit).toBe(850_000);
    expect(formatMicrosToDecimal(computeLineTotalMicros(waUnit, 3, 1))).toBe('2.550000');

    // Sub-cent per-1,000 email pricing: $0.05 / 1000 = $0.000050 (50 micro-units)
    const sesBlock = parseDecimalToMicros('0.05');
    expect(computeLineTotalMicros(sesBlock, 1, 1000)).toBe(50);
    expect(formatMicrosToDecimal(computeLineTotalMicros(sesBlock, 1, 1000))).toBe('0.000050');
  });

  it('resolves effective-dated rate cards without mutating history and blocks overlaps', () => {
    const registry = buildFixtureRegistry();

    const novCard = registry.resolveRate({
      channel: 'whatsapp',
      provider: 'meta_cloud',
      market: 'IN',
      messageCategory: 'marketing',
      occurredAt: '2026-11-15T10:00:00.000Z',
    });
    expect(novCard.version).toBe(1);
    expect(novCard.unitPriceDecimal).toBe('0.8500');

    const decCard = registry.resolveRate({
      channel: 'whatsapp',
      provider: 'meta_cloud',
      market: 'IN',
      messageCategory: 'marketing',
      occurredAt: '2026-12-05T10:00:00.000Z',
    });
    expect(decCard.version).toBe(2);
    expect(decCard.unitPriceDecimal).toBe('0.9000');

    expect(() =>
      registry.register({
        id: 'rc-wa-in-mkt-overlap',
        version: 1,
        channel: 'whatsapp',
        provider: 'meta_cloud',
        market: 'IN',
        messageCategory: 'marketing',
        currency: 'INR',
        unitPriceDecimal: '0.8000',
        perUnits: 1,
        effectiveFrom: '2026-11-15T00:00:00.000Z',
        effectiveTo: '2026-12-15T00:00:00.000Z',
      })
    ).toThrowError(RateCardOverlapError);
  });

  it('decouples raw usage recording from pricing so missing rate cards never lose events', async () => {
    const store = new InMemoryUsageLedgerStore();
    const registry = buildFixtureRegistry();

    const rawResult = await store.recordUsageEvent({
      clientId: 'client-alpha',
      channel: 'whatsapp',
      provider: 'meta_cloud',
      eventType: 'message.sent',
      recipientRef: '+12025550101',
      market: 'US',
      messageCategory: 'utility',
      units: 1,
      deliveryStatus: 'sent',
      idempotencyKey: 'evt-us-1',
      correlationId: 'corr-us-1',
      occurredAt: '2026-12-05T12:00:00.000Z',
    });
    expect(rawResult.status).toBe('recorded');
    expect(() => priceUsageEvent(rawResult.event, registry)).toThrowError(RateCardNotFoundError);

    // Raw event remains safely persisted in the ledger
    const rawList = await store.listRawEventsByClient('client-alpha');
    expect(rawList).toHaveLength(1);

    // Once the rate card is registered, the stored raw event can be priced
    registry.register({
      id: 'rc-wa-us-util',
      version: 1,
      channel: 'whatsapp',
      provider: 'meta_cloud',
      market: 'US',
      messageCategory: 'utility',
      currency: 'USD',
      unitPriceDecimal: '0.0150',
      perUnits: 1,
      effectiveFrom: '2026-12-01T00:00:00.000Z',
      effectiveTo: null,
    });
    const priced = priceUsageEvent(rawResult.event, registry);
    await store.savePricedEvent(priced);
    expect(priced.currency).toBe('USD');
    expect(priced.totalMicros).toBe(15_000);
  });

  it('guarantees zero duplicate billing on replay and isolates idempotency per clientId', async () => {
    const store = new InMemoryUsageLedgerStore();
    const registry = buildFixtureRegistry();

    const baseInput = {
      clientId: 'client-alpha',
      channel: 'whatsapp' as const,
      provider: 'meta_cloud' as const,
      eventType: 'template.sent',
      recipientRef: '+12025550100',
      market: 'IN',
      messageCategory: 'marketing' as const,
      units: 1,
      deliveryStatus: 'delivered' as const,
      idempotencyKey: 'shared-key-001',
      correlationId: 'corr-001',
      occurredAt: '2026-12-05T10:00:00.000Z',
    };

    const first = await meterUsage(store, baseInput, registry);
    expect(first.status).toBe('metered');

    for (let i = 0; i < 4; i += 1) {
      const replay = await meterUsage(store, baseInput, registry);
      expect(replay.status).toBe('duplicate');
    }

    // Different client reusing the same idempotencyKey must NOT collide or leak
    const otherClient = await meterUsage(
      store,
      { ...baseInput, clientId: 'client-beta', correlationId: 'corr-002' },
      registry
    );
    expect(otherClient.status).toBe('metered');

    const alphaEvents = await store.listPricedEventsByClient('client-alpha');
    const betaEvents = await store.listPricedEventsByClient('client-beta');
    expect(alphaEvents).toHaveLength(1);
    expect(betaEvents).toHaveLength(1);
    expect(alphaEvents[0]?.totalMicros).toBe(900_000);
  });

  it('isolates non-billable statuses with zero cost and exports multi-currency totals safely', async () => {
    const store = new InMemoryUsageLedgerStore();
    const registry = buildFixtureRegistry();

    // Billable WhatsApp (INR)
    await meterUsage(
      store,
      {
        clientId: 'client-multi',
        channel: 'whatsapp',
        provider: 'meta_cloud',
        eventType: 'template.sent',
        recipientRef: '+12025550102',
        market: 'IN',
        messageCategory: 'marketing',
        units: 1,
        deliveryStatus: 'delivered',
        idempotencyKey: 'm-1',
        correlationId: 'c-1',
        occurredAt: '2026-12-05T10:00:00.000Z',
      },
      registry
    );

    // Non-billable WhatsApp failure
    await meterUsage(
      store,
      {
        clientId: 'client-multi',
        channel: 'whatsapp',
        provider: 'meta_cloud',
        eventType: 'template.failed',
        recipientRef: '=HYPERLINK("http://evil")',
        market: 'IN',
        messageCategory: 'marketing',
        units: 1,
        deliveryStatus: 'failed',
        idempotencyKey: 'm-2',
        correlationId: 'c-2',
        occurredAt: '2026-12-05T10:05:00.000Z',
      },
      registry
    );

    // Billable Email (USD)
    await meterUsage(
      store,
      {
        clientId: 'client-multi',
        channel: 'email',
        provider: 'ses',
        eventType: 'email.sent',
        recipientRef: 'ops@example.com',
        market: 'GLOBAL',
        messageCategory: 'transactional',
        units: 1,
        deliveryStatus: 'sent',
        idempotencyKey: 'e-1',
        correlationId: 'c-3',
        occurredAt: '2026-12-05T10:10:00.000Z',
      },
      registry
    );

    const summary = await exportUsageEvents(store, {
      clientId: 'client-multi',
      from: '2026-12-01T00:00:00.000Z',
      to: '2026-12-31T23:59:59.999Z',
    });

    expect(summary.totalEvents).toBe(3);
    expect(summary.billableCount).toBe(2);
    expect(summary.nonBillableCount).toBe(1);
    expect(summary.totalsByCurrency).toEqual({
      INR: '0.900000',
      USD: '0.000050',
    });

    const csv = formatUsageExportCsv(summary);
    // Neutralizes formula prefixes (+ and =) in CSV cells
    expect(csv).toContain('"\'+12025550102"');
    expect(csv).toContain('"\'=HYPERLINK(""http://evil"")"');
  });

  it('evaluates currency-scoped quota thresholds and invokes optional policy hook', async () => {
    const hookCalls: QuotaEvaluation[] = [];
    const hook = (ev: QuotaEvaluation) => {
      hookCalls.push(ev);
    };

    const warn50 = await evaluateQuota(
      {
        clientId: 'client-q',
        currency: 'INR',
        periodLimitMicros: 1_000_000,
        currentSpendMicros: 550_000,
      },
      hook
    );
    expect(warn50.level).toBe('warn_50');

    const warn25 = await evaluateQuota(
      {
        clientId: 'client-q',
        currency: 'INR',
        periodLimitMicros: 1_000_000,
        currentSpendMicros: 800_000,
      },
      hook
    );
    expect(warn25.level).toBe('warn_25');

    const warn10 = await evaluateQuota(
      {
        clientId: 'client-q',
        currency: 'INR',
        periodLimitMicros: 1_000_000,
        currentSpendMicros: 920_000,
      },
      hook
    );
    expect(warn10.level).toBe('warn_10');

    const exhausted = await evaluateQuota(
      {
        clientId: 'client-q',
        currency: 'INR',
        periodLimitMicros: 1_000_000,
        currentSpendMicros: 1_100_000,
      },
      hook
    );
    expect(exhausted.level).toBe('exhausted');
    expect(exhausted.remainingMicros).toBe(0);
    expect(hookCalls).toHaveLength(4);
  });
});
