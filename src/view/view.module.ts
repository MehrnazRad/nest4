import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ViewController } from './view.controller';

import { CustomerModule } from 'src/customer/customer.module';  // ایمپورت ماژول مشتری‌ها
import { ProductModule } from 'src/product/product.module';     // ایمپورت ماژول محصولات
import { UserModule } from 'src/user/user.module';             // ایمپورت ماژول کاربران

import { DraftItemsEntity } from 'src/Modules/Entity/MySql/draft-items.entity';
import { ProductsEntity } from 'src/Modules/Entity/MySql/products.entity';
import { CustomersEntity } from 'src/Modules/Entity/MySql/customers.entity';
import { StoragesEntity } from 'src/Modules/Entity/MySql/storages.entity';
import { DraftsEntity } from 'src/Modules/Entity/MySql/drafts.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DraftItemsEntity,
      ProductsEntity,
      CustomersEntity,
      StoragesEntity,
      DraftsEntity,
    ]),

    CustomerModule,  // اضافه‌شده
    ProductModule,
    UserModule,
  ],
  controllers: [ViewController],
  // providers حذف شده چون سرویس‌ها داخل ماژول خودشون هستن و اینجا فقط ایمپورتشون کردی
})
export class ViewModule {}
