import { DeepPartial, EntityManager } from 'typeorm';
import { Address } from '../entity/address.entity';

export interface IAddressRepository {
    create(address: DeepPartial<Address>, manager?: EntityManager): Promise<Address>;
    findByUserId(userId: number, manager?: EntityManager): Promise<Address[]>;
}
