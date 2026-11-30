import { DeepPartial, EntityManager, FindOptionsWhere } from 'typeorm';
import { User } from '../entity/user.entity';

export interface IUserRepository {
    create(user: DeepPartial<User>, manager?: EntityManager): Promise<User>;
    findAll(manager?: EntityManager): Promise<User[]>;
    findOne(where: FindOptionsWhere<User>, manager?: EntityManager): Promise<User | null>;
    findById(id: number, manager?: EntityManager): Promise<User | null>;
    update(id: number, user: DeepPartial<User>, manager?: EntityManager): Promise<User | null>;
    findByEmail(email: string, manager?: EntityManager): Promise<User | null>;
    createViaSp(name: string, email: string, manager?: EntityManager): Promise<User | null>;
    findAllViaSp(manager?: EntityManager): Promise<User[]>;
    updateViaSp(id: number, user: DeepPartial<User>, manager?: EntityManager): Promise<User | null>;
}
