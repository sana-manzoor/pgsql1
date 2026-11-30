// turns TENANT_DATABASES ("tenant1:firstDb,tenant2:secondDb") into a map of tenant id -> database name
export function parseTenantDatabases(value: string): Map<string, string> {
    const tenants = new Map<string, string>();

    for (const pair of value.split(',')) {
        const [tenantId, database, ...rest] = pair.split(':').map((part) => part.trim());
        if (!tenantId || !database || rest.length > 0) {
            throw new Error(`TENANT_DATABASES must look like "tenant1:db1,tenant2:db2", got "${value}"`);
        }
        if (tenants.has(tenantId)) {
            throw new Error(`TENANT_DATABASES lists tenant "${tenantId}" more than once`);
        }
        tenants.set(tenantId, database);
    }
    return tenants;
}
