/**
 * @pathixo/configuration
 *
 * Compose multiple config scopes using `mergeScopes`:
 * ```ts
 * const env = loadConfig(mergeScopes(baseEnvSchema, databaseEnvSchema, redisEnvSchema));
 * ```
 */
export {
  ConfigValidationError,
  loadConfig,
  type ConfigIssue,
  type LoadConfigOptions,
} from './loader';
export { formatSafeConfig, isSensitiveKey, redactConfig, redactUrlPassword } from './redaction';
export { baseEnvSchema, databaseEnvSchema, mergeScopes, redisEnvSchema } from './scopes';
