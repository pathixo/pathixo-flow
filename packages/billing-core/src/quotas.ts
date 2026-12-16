import type { Currency } from './rate-card';

export type QuotaWarningLevel = 'ok' | 'warn_50' | 'warn_25' | 'warn_10' | 'exhausted';

export interface ClientQuotaConfig {
  readonly clientId: string;
  readonly currency: Currency;
  readonly periodLimitMicros: number;
  readonly currentSpendMicros: number;
}

export interface QuotaEvaluation {
  readonly clientId: string;
  readonly currency: Currency;
  readonly level: QuotaWarningLevel;
  readonly remainingMicros: number;
  readonly remainingPercent: number;
}

export type QuotaPolicyHook = (evaluation: QuotaEvaluation) => void | Promise<void>;

export async function evaluateQuota(
  config: ClientQuotaConfig,
  policyHook?: QuotaPolicyHook
): Promise<QuotaEvaluation> {
  if (config.periodLimitMicros <= 0) {
    throw new Error('periodLimitMicros must be positive.');
  }
  if (config.currentSpendMicros < 0) {
    throw new Error('currentSpendMicros cannot be negative.');
  }

  const remainingMicros = Math.max(0, config.periodLimitMicros - config.currentSpendMicros);
  const remainingPercent = Number(((remainingMicros / config.periodLimitMicros) * 100).toFixed(2));

  let level: QuotaWarningLevel = 'ok';
  if (remainingMicros === 0) {
    level = 'exhausted';
  } else if (remainingPercent <= 10) {
    level = 'warn_10';
  } else if (remainingPercent <= 25) {
    level = 'warn_25';
  } else if (remainingPercent <= 50) {
    level = 'warn_50';
  }

  const evaluation: QuotaEvaluation = Object.freeze({
    clientId: config.clientId,
    currency: config.currency,
    level,
    remainingMicros,
    remainingPercent,
  });

  if (level !== 'ok' && policyHook) {
    await policyHook(evaluation);
  }

  return evaluation;
}
