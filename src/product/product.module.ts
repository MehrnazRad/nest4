import { MiddlewareConsumer, Module, RequestMethod } from "@nestjs/common";
import { ProductController } from "./product.controller";
import { ProductService } from "./product.service";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ProductsEntity } from "src/Modules/Entity/MySql/products.entity";
import { DraftItemsEntity } from "src/Modules/Entity/MySql/draft-items.entity";
import { StoragesEntity } from "src/Modules/Entity/MySql/storages.entity";
import { InventoriesEntity } from "src/Modules/Entity/MySql/inventories.entity";
import { CategoryOnesEntity } from "src/Modules/Entity/MySql/category-ones.entity";
import { UserEntity } from "src/Modules/Entity/MySql/user.entity";
import { DraftsEntity } from "src/Modules/Entity/MySql/drafts.entity";

import { UserModule } from "src/user/user.module";
import { JwtModule } from "@nestjs/jwt";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductsEntity,
      DraftItemsEntity,
      StoragesEntity,
      InventoriesEntity,
      CategoryOnesEntity,
      UserEntity,
      DraftsEntity,
    ]),
    UserModule,
    JwtModule, // برای UserService و JwtModule که داخل UserModule هست
  ],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [ProductService], // فقط ProductService رو اکسپورت می‌کنیم، UserService توی UserModule اکسپورت شده
})
export class ProductModule {}
