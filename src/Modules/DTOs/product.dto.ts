import { IsNumber, IsString } from "class-validator";

// حذف یا جایگزینی کامل
export class CreateProductWithTokenDto {
  @IsString()
  ProductName: string;

  @IsNumber()
  StorageId: number;

  @IsNumber()
  QtyIn: number;

  @IsNumber()
  FeeEnter: number;
}