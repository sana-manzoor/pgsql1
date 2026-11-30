import { Injectable, NotFoundException, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { Address } from '../addresses/entity/address.entity';
import { User } from '../users/entity/user.entity';
import { parseTenantDatabases } from './tenant-databases';

@Injectable()
export class TenantConnectionService implements OnApplicationShutdown {
    private readonly databases: Map<string, string>;
    private readonly connections = new Map<string, Promise<DataSource>>();

    constructor(private readonly config: ConfigService) {
        this.databases = parseTenantDatabases(this.config.getOrThrow<string>('TENANT_DATABASES'));
    }

    // one DataSource (its own connection pool) per tenant - opened on the tenant's first request, reused after that
    getDataSource(tenantId: string): Promise<DataSource> {
        const database = this.databases.get(tenantId);
        if (!database) {
            throw new NotFoundException(`Unknown tenant "${tenantId}"`);
        }

        let connection = this.connections.get(tenantId);
        if (!connection) {
            connection = new DataSource({
                type: 'postgres',
                host: this.config.get<string>('DB_HOST'),
                port: this.config.get<number>('DB_PORT'),
                username: this.config.get<string>('DB_USERNAME'),
                password: this.config.get<string>('DB_PASSWORD'),
                database,
                entities: [User, Address],  // every new entity must be added here
                synchronize: false,  //TypeORM can drop or rename columns that don't match your entity, and you could lose data.
                poolSize: 5,  // per tenant: tenants x poolSize must stay under Postgres max_connections
            }).initialize();

            // a failed connect must not stay cached, so the tenant's next request tries again
            connection.catch(() => this.connections.delete(tenantId));
            this.connections.set(tenantId, connection);
        }
        return connection;
    }

    async onApplicationShutdown(): Promise<void> {
        const results = await Promise.allSettled(this.connections.values());
        for (const result of results) {
            if (result.status === 'fulfilled' && result.value.isInitialized) {
                await result.value.destroy();
            }
        }
    }
}
