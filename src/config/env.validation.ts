import { parseTenantDatabases } from '../tenancy/tenant-databases';

const REQUIRED = ['DB_HOST', 'DB_PORT', 'DB_USERNAME', 'DB_PASSWORD', 'TENANT_DATABASES'];

// runs once at startup - the app refuses to start if a variable is missing or invalid
export function validate(config: Record<string, any>) {
    const missing = REQUIRED.filter((key) => !config[key]);
    if (missing.length > 0) {
        throw new Error(`Missing environment variables: ${missing.join(', ')}`);
    }

    const port = Number(config.DB_PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error(`DB_PORT must be a valid port number, got "${config.DB_PORT}"`);
    }

    parseTenantDatabases(config.TENANT_DATABASES); // throws if the list is malformed

    return { ...config, DB_PORT: port };
}
