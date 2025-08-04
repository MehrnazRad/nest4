import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DraftItemsEntity } from "./draft-items.entity";

@Module({
  imports: [TypeOrmModule.forFeature([DraftItemsEntity])],
  exports: [TypeOrmModule],
})
export class DraftItemsModule {}