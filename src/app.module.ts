import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { ConfigModule } from '@nestjs/config';
import { validate } from './config/env.validation';
import { TenancyModule } from './tenancy/tenancy.module';

@Module({
  imports: [
    ConfigModule.forRoot({isGlobal:true, validate}),
    // no single database connection here any more: each tenant's connection is opened in src/tenancy
    UsersModule,TenancyModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
