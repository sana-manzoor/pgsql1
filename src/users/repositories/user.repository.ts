import { Inject, Injectable } from '@nestjs/common';
import { DataSource, DeepPartial, EntityManager } from 'typeorm';
import { User } from '../entity/user.entity';
import { IUserRepository } from '../interface/user.interface';
import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { TENANT_DATA_SOURCE } from '../../tenancy/tenancy.constants';

@Injectable()
export class UserRepository extends AbstractRepository<User> implements IUserRepository {
    constructor(
        @Inject(TENANT_DATA_SOURCE) dataSource: DataSource  // the current request's tenant database
    ) {
        super(dataSource.getRepository(User))
    }

    async findByEmail(email: string, manager?: EntityManager): Promise<User | null> {
        return this.getRepo(manager).findOneBy({ email });
    }

    // calls the create_user stored procedure in the DB - its INOUT p_id comes back as the new user's id
    async createViaSp(name: string, email: string, manager?: EntityManager): Promise<User | null> {
        const [row] = await this.getRepo(manager).query(
            'CALL public.create_user($1, $2, NULL)',
            [name, email],
        );
        return this.findById(row.p_id, manager);
    }

    async findAllViaSp(manager?: EntityManager): Promise<User[]> {
        return this.getRepo(manager).query('SELECT * FROM public.get_all_users()');
    }

    //update using stored procedure
    async updateViaSp(id: number, user: DeepPartial<User>, manager?: EntityManager): Promise<User | null> {
        const [row] = await this.getRepo(manager).query(
            'CALL public.update_user($1, $2, $3, NULL)',
            [id, user.name, user.email],
        );
        return this.findById(row.p_id, manager);
    }
}
