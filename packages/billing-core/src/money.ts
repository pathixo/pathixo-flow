export const MICRO_SCALE = 1_000_000;
export const MICRO_DECIMALS = 6;

const DECIMAL_PATTERN = /^\d+(?:\.\d{1,6})?$/;

export function parseDecimalToMicros(decimalStr: string): number {
  const trimmed = decimalStr.trim();
  if (!DECIMAL_PATTERN.test(trimmed)) {
    throw new Error(
      `Invalid decimal amount "${decimalStr}": expected up to ${MICRO_DECIMALS} decimal places.`
    );
  }

  const [wholePart = '0', fracPart = ''] = trimmed.split('.');
  const paddedFrac = fracPart.padEnd(MICRO_DECIMALS, '0');
  const micros = Number.parseInt(wholePart, 10) * MICRO_SCALE + Number.parseInt(paddedFrac, 10);

  if (!Number.isSafeInteger(micros)) {
    throw new Error(`Decimal amount "${decimalStr}" exceeds safe integer range.`);
  }
  return micros;
}

export function formatMicrosToDecimal(micros: number): string {
  if (!Number.isSafeInteger(micros) || micros < 0) {
    throw new Error(`Invalid micro-unit amount: ${String(micros)}`);
  }
  const whole = Math.floor(micros / MICRO_SCALE);
  const frac = String(micros % MICRO_SCALE).padStart(MICRO_DECIMALS, '0');
  return `${whole}.${frac}`;
}

export function computeLineTotalMicros(
  unitPriceMicros: number,
  units: number,
  perUnits: number
): number {
  if (!Number.isSafeInteger(unitPriceMicros) || unitPriceMicros < 0) {
    throw new Error('unitPriceMicros must be a non-negative safe integer.');
  }
  if (!Number.isInteger(units) || units < 0) {
    throw new Error('units must be a non-negative integer.');
  }
  if (!Number.isInteger(perUnits) || perUnits <= 0) {
    throw new Error('perUnits must be a positive integer.');
  }

  return Math.round((unitPriceMicros * units) / perUnits);
}
