import { Module } from "@nestjs/common";
import { CustomerController } from "./customer.controller";
import { CustomerService } from "./customer.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CustomersEntity } from "src/Modules/Entity/MySql/customers.entity";


@Module({
  imports: [
    TypeOrmModule.forFeature([
CustomersEntity,
    ]),
  ],
  controllers: [CustomerController],
  providers: [CustomerService],
  exports: [CustomerService],
})
export class CustomerModule {}
