import { Module, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import type { Request } from 'express';
import { TENANT_DATA_SOURCE } from './tenancy.constants';
import { TenantConnectionService } from './tenant-connection.service';
import { resolveTenantId } from './tenant.resolver';

@Module({
  providers: [
    TenantConnectionService,
    {
      // request scoped: resolved again for every request, so each request gets its own tenant's DataSource
      provide: TENANT_DATA_SOURCE,
      scope: Scope.REQUEST,
      inject: [REQUEST, TenantConnectionService],
      useFactory: (request: Request, tenants: TenantConnectionService) =>
        tenants.getDataSource(resolveTenantId(request)),
    },
  ],
  exports: [TENANT_DATA_SOURCE],
})
export class TenancyModule { }
