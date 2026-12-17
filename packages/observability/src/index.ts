/**
 * @pathixo/observability
 *
 * Structured JSON logging, correlation ID propagation (CORE-004 / CORE-005),
 * PII/secret redaction, and swappable log transports.
 */
export {
  CORRELATION_ID_HEADER,
  attachCorrelationToPayload,
  createCorrelationContext,
  extractCorrelationFromPayload,
  extractCorrelationId,
  getCorrelationContext,
  getCorrelationId,
  injectCorrelationHeader,
  runWithCorrelationContext,
  type CorrelationContext,
  type CreateCorrelationContextOptions,
} from './correlation';
export {
  createLogger,
  type LogInput,
  type LogMethodOptions,
  type Logger,
  type LoggerOptions,
} from './logger';
export {
  isPiiKey,
  isRedactedKey,
  isSensitiveKey,
  redactLogContext,
  redactString,
  redactUrlPassword,
} from './redaction';
export {
  InMemoryTransport,
  StdoutTransport,
  type LogLevel,
  type LogOutcome,
  type LogTransport,
  type StdoutTransportOptions,
  type StructuredLogRecord,
} from './transport';
