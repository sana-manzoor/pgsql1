import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { TENANT_DATA_SOURCE } from '../tenancy/tenancy.constants';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: 'IUserRepository', useValue: {} },
        { provide: 'IAddressRepository', useValue: {} },
        { provide: TENANT_DATA_SOURCE, useValue: {} },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
