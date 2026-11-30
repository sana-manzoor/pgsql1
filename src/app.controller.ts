import { Controller, Get, Inject } from '@nestjs/common';
import { AppService } from './app.service';
import { TENANT_DATA_SOURCE } from './tenancy/tenancy.constants';
import { DataSource } from 'typeorm';

@Controller('api')
export class AppController {
  constructor(private readonly appService: AppService,@Inject(TENANT_DATA_SOURCE) private readonly dataSource: DataSource) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('db-check')
  async dbCheck() {
    const [row] = await this.dataSource.query('SELECT current_database()');
    return row;
  }
}
