/**
 * @pathixo/configuration
 *
 * Compose multiple config scopes (including refined ZodEffects scopes) using `mergeScopes`:
 * ```ts
 * const env = loadConfig(mergeScopes(baseEnvSchema, databaseEnvSchema, emailEnvSchema));
 * ```
 */
export {
  ConfigValidationError,
  loadConfig,
  type ConfigIssue,
  type LoadConfigOptions,
} from './loader';
export { formatSafeConfig, isSensitiveKey, redactConfig, redactUrlPassword } from './redaction';
export {
  baseEnvSchema,
  databaseEnvSchema,
  emailEnvSchema,
  mergeScopes,
  redisEnvSchema,
  whatsappEnvSchema,
} from './scopes';
