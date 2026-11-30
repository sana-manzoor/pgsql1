import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UserRepository } from './repositories/user.repository';
import { AddressRepository } from '../addresses/repositories/address.repository';
import { TenancyModule } from '../tenancy/tenancy.module';

@Module({
  imports: [TenancyModule],
  controllers: [UsersController],
  providers: [
    UsersService,
    { provide: 'IUserRepository', useClass: UserRepository },
    { provide: 'IAddressRepository', useClass: AddressRepository },
  ],
  exports: [UsersService]
})
export class UsersModule { }
