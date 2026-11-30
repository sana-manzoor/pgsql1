import { DeepPartial, EntityManager, FindOptionsWhere, ObjectLiteral, Repository } from 'typeorm';

export abstract class AbstractRepository<T extends ObjectLiteral & { id: number }> {
    constructor(protected readonly repository: Repository<T>) { }

    // inside a transaction use the transaction's manager -same idea as passing a Mongo session
    protected getRepo(manager?: EntityManager): Repository<T> {
        return manager ? manager.getRepository(this.repository.target) : this.repository;
    }

    async create(data: DeepPartial<T>, manager?: EntityManager): Promise<T> {
        const repo = this.getRepo(manager);
        return repo.save(repo.create(data));
    }

    async findAll(manager?: EntityManager): Promise<T[]> {
        return this.getRepo(manager).find();
    }

    async findOne(where: FindOptionsWhere<T>, manager?: EntityManager): Promise<T | null> {
        return this.getRepo(manager).findOneBy(where);
    }

    async findById(id: number, manager?: EntityManager): Promise<T | null> {
        return this.getRepo(manager).findOneBy({ id } as FindOptionsWhere<T>);
    }

    async findMany(where: FindOptionsWhere<T>, manager?: EntityManager): Promise<T[]> {
        return this.getRepo(manager).findBy(where);
    }

    // like findByIdAndUpdate: returns null when the row doesn't exist
    async update(id: number, data: DeepPartial<T>, manager?: EntityManager): Promise<T | null> {
        const repo = this.getRepo(manager);
        const entity = await repo.preload({ ...data, id } as DeepPartial<T>);
        if (!entity) return null;
        return repo.save(entity);
    }
}
