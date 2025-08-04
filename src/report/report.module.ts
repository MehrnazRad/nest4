import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportController } from './report.controller';
import { ReportService } from './report.service';
import { CustomersEntity } from 'src/Modules/Entity/MySql/customers.entity';
import { StoragesEntity } from 'src/Modules/Entity/MySql/storages.entity';
import { ProductsEntity } from 'src/Modules/Entity/MySql/products.entity';
import { DraftItemsEntity } from 'src/Modules/Entity/MySql/draft-items.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CustomersEntity,
      StoragesEntity,
      ProductsEntity,
      DraftItemsEntity,
    ]),
  ],
  controllers: [ReportController],
  providers: [ReportService],
})
export class ReportModule {}