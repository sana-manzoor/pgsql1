import { BadRequestException } from '@nestjs/common';
import type { Request } from 'express';
import { TENANT_HEADER } from './tenancy.constants';

// the only place that decides which tenant a request belongs to.
// a header can be set by anyone, so once login exists read the tenant from the JWT here instead.
export function resolveTenantId(request: Request): string {
    const tenantId = request.headers[TENANT_HEADER];
    if (typeof tenantId !== 'string' || tenantId.trim() === '') {
        throw new BadRequestException(`${TENANT_HEADER} header is required`);
    }
    return tenantId.trim();
}
