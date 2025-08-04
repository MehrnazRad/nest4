import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  Headers,
  NotFoundException,
  Post,
  Query,
  Req,
} from "@nestjs/common";
import { ProductService } from "./product.service";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CreateProductWithTokenDto } from "src/Modules/DTOs/product.dto";
import { UserService } from "src/user/user.service";
import { Request, Response } from "express";

@ApiTags("Product")
@Controller("product")
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly userService: UserService
  ) {}

  @Get("getProductNames")
  async getProductNames() {
    return {
      title: "لیست محصولات",
      data: await this.productService.getProductNames(),
    };
  }

  @Get("getStoragesNames")
  async getStoragesNames() {
    return {
      title: "لیست انبارها",
      data: await this.productService.getStoragesNames(),
    };
  }

  @Get("getAllProductsByStorage")
  async getAllProductsByStorage(@Query("storageId") storageId?: string) {
    const finalId =
      !storageId || storageId === "all" ? "all" : parseInt(storageId);

    if (finalId !== "all" && isNaN(finalId as number)) {
      throw new BadRequestException("شناسه انبار معتبر نیست");
    }

    return this.productService.getAllProductsByStorage({
      storageId: finalId,
    });
  }

  @Get("getQtyReport")
  async getQtyReport(@Query("productId") productId: string) {
    const id = Number(productId);
    if (isNaN(id)) {
      throw new BadRequestException("شناسه محصول معتبر نیست");
    }
    return await this.productService.getQtyReportById(id);
  }

  // @ApiBearerAuth()
  // @Post("create-entry")
  // async createEntry(
  //   @Headers("authorization") userId: string,
  //   @Body() dto: CreateProductWithTokenDto,
  // ) {
  //   console.log(userId);
  //   // await this.productService.createEntry(dto, user);

  //   return { message: "ثبت کالا موفق بود" }; // ریدایرکت حذف شد
  // }

  @ApiBearerAuth()
  @Post("create-entry")
  async createEntry(@Req() req, @Body() dto: CreateProductWithTokenDto) {
    const token = req.headers["authorization"] || "";
    return this.productService.createEntry(dto, token);
  }
}
