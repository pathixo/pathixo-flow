import { loadConfig } from './loader';
import { baseEnvSchema, databaseEnvSchema, mergeScopes, redisEnvSchema } from './scopes';

const demoSchema = mergeScopes(baseEnvSchema, databaseEnvSchema, redisEnvSchema);

loadConfig(demoSchema, { onError: 'exit' });
