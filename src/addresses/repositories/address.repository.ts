import { Inject, Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { Address } from '../entity/address.entity';
import { IAddressRepository } from '../interface/address.interface';
import { TENANT_DATA_SOURCE } from '../../tenancy/tenancy.constants';

@Injectable()
export class AddressRepository extends AbstractRepository<Address> implements IAddressRepository {
    constructor(
        @Inject(TENANT_DATA_SOURCE) dataSource: DataSource  // the current request's tenant database
    ) {
        super(dataSource.getRepository(Address))
    }

    async findByUserId(userId: number, manager?: EntityManager): Promise<Address[]> {
        return this.getRepo(manager).findBy({ userId });
    }
}
