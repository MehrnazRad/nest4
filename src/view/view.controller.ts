import {
  Controller,
  Query,
  Param,
  BadRequestException,
  Res,
  Render,
  Get,
  Req,
} from "@nestjs/common";
import { Request } from "express";
import { Response } from "express";
import { ProductService } from "src/product/product.service";
import { CustomerService } from "src/customer/customer.service";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { DraftItemsEntity } from "src/Modules/Entity/MySql/draft-items.entity";
import { CreateProductWithTokenDto } from "src/Modules/DTOs/product.dto";
import { UserService } from "src/user/user.service";
import { LoginDto } from "src/Modules/DTOs/login.dto";

interface RequestWithCookies extends Request {
  cookies: { [key: string]: string };
}

@Controller("view")
export class ViewController {
  constructor(
    private readonly productService: ProductService,
    private readonly userService: UserService,
    private readonly customerService: CustomerService,
    @InjectRepository(DraftItemsEntity)
    private readonly draftItemRepo: Repository<DraftItemsEntity>
  ) {}

  @Get()
  @Render("home")
  async home() {
    const totalCustomers = (await this.customerService.getAllCustomers())
      .length;
    const totalProducts = (await this.productService.getProductNames()).length;
    const storages = await this.productService.getStoragesNames();
    const totalStorages = storages.length;
    const totalDraftItems = await this.draftItemRepo.count();

    return {
      title: "به داشبورد انبارداری خوش آمدید",
      description: " خلاصه وضعیت کلی سامانه در ماه اخیر",
      totalCustomers,
      totalProducts,
      totalStorages,
      totalDraftItems,
      viewName: "home",
    };
  }

  @Get("simpleReport")
  @Render("report")
  async renderSimpleReport() {
    const totalCustomers = (await this.customerService.getAllCustomers())
      .length;
    const totalProducts = (await this.productService.getProductNames()).length;
    const storages = await this.productService.getStoragesNames();
    const totalStorages = storages.length;
    const totalDraftItems = await this.draftItemRepo.count();

    return {
      title: "گزارش ماهانه",
      description: "خلاصه وضعیت کلی سامانه در این ماه:",
      totalCustomers,
      totalProducts,
      totalStorages,
      totalDraftItems,
      viewName: "report",
    };
  }

  @Get("getProductNames")
  @Render("productNames")
  async getProductNames() {
    const products = await this.productService.getProductNames();
    const dataWithRow = products.map((p, i) => ({ ...p, RowNumber: i + 1 }));
    const totalCustomers = (await this.customerService.getAllCustomers())
      .length;
    const totalProducts = products.length;
    const storages = await this.productService.getStoragesNames();
    const totalStorages = storages.length;
    const totalDraftItems = await this.draftItemRepo.count();

    return {
      title: "لیست محصولات",
      description: " خلاصه وضعیت کلی سامانه در ماه اخیر",
      totalCustomers,
      totalProducts,
      totalStorages,
      totalDraftItems,
      data: dataWithRow,
      viewName: "productNames",
    };
  }

  @Get("getStoragesNames")
  @Render("storagesNames")
  async getStoragesNames() {
    const storages = await this.productService.getStoragesNames();
    const totalCustomers = (await this.customerService.getAllCustomers())
      .length;
    const totalProducts = (await this.productService.getProductNames()).length;
    const totalStorages = storages.length;
    const totalDraftItems = await this.draftItemRepo.count();

    return {
      title: "لیست انبارها",
      description: " خلاصه وضعیت کلی سامانه در ماه اخیر",
      totalCustomers,
      totalProducts,
      totalStorages,
      totalDraftItems,
      data: storages,
      viewName: "storagesNames",
    };
  }

  @Get("productsByStorage")
  @Render("productsByStorage")
  async getAllProductsByStorage(@Query("storageId") storageId?: string) {
    const finalId =
      !storageId || storageId === "all" ? "all" : parseInt(storageId);
    const totalCustomers = (await this.customerService.getAllCustomers())
      .length;
    const totalProducts = (await this.productService.getProductNames()).length;
    const storages = await this.productService.getStoragesNames();
    const totalStorages = storages.length;
    const totalDraftItems = await this.draftItemRepo.count();

    if (finalId !== "all" && isNaN(finalId as number)) {
      throw new BadRequestException("شناسه انبار معتبر نیست");
    }

    return {
      title: "جستجوی محصولات انبار",
      description: " خلاصه وضعیت کلی سامانه در ماه اخیر",
      totalCustomers,
      totalProducts,
      totalStorages,
      totalDraftItems,
      data: await this.productService.getAllProductsByStorage({
        storageId: finalId,
      }),
      select: storages,
      selectedStorage: storageId || "all",
      viewName: "productsByStorage",
    };
  }

  @Get("login")
  @Render("login")
  async loginForm() {
    return {
      title: "فرم ورود",
      viewName: "login",
    };
  }



  @Get('entry')
  @Render('entry')
  async getEntryForm() {
   

    return {
      title: 'فرم ورود کالا',
      // user,
    };
  }

 
  @Get("qtyReportForm")
  @Render("qtyReport")
  async renderQtyReport(@Query("productId") productId?: string) {
    const id = Number(productId);
    const products = await this.productService.getProductNames();
    const totalCustomers = (await this.customerService.getAllCustomers())
      .length;
    const totalProducts = products.length;
    const storages = await this.productService.getStoragesNames();
    const totalStorages = storages.length;
    const totalDraftItems = await this.draftItemRepo.count();

    if (!productId || isNaN(id)) {
      return {
        title: "گزارش موجودی محصول",
        description: " خلاصه وضعیت کلی سامانه در ماه اخیر",
        totalCustomers,
        totalProducts,
        totalStorages,
        totalDraftItems,
        products,
        productId: "",
        error: "شناسه محصول معتبر نیست",
        viewName: "qtyReport",
      };
    }

    try {
      const data = await this.productService.getQtyReportById(id);
      return {
        title: "📦 گزارش موجودی محصول",
        products,
        data,
        productId,
        viewName: "qtyReport",
      };
    } catch (err) {
      return {
        title: "📦 گزارش موجودی محصول",
        products,
        productId,
        error: err.message,
        viewName: "qtyReport",
      };
    }
  }

  @Get("customers")
  @Render("customers")
  async renderCustomers(
    @Query("role") role?: string,
    @Query("storageId") storageId?: string
  ) {
    let customers: {
      id: number;
      name: string;
      phone: string;
      address: string;
    }[] = [];
    const roleValue = role || "0";
    const storageValue = storageId || "0";
    const storageIdNum = Number(storageValue);
    const totalCustomers = (await this.customerService.getAllCustomers())
      .length;
    const totalProducts = (await this.productService.getProductNames()).length;
    const storages = await this.productService.getStoragesNames();
    const totalStorages = storages.length;
    const totalDraftItems = await this.draftItemRepo.count();

    if (roleValue !== "0" && storageValue !== "0") {
      customers = await this.customerService.getCustomersByRoleAndStorage(
        roleValue as "buyer" | "supplier",
        storageIdNum
      );
    } else if (roleValue !== "0") {
      if (roleValue === "buyer") {
        customers = await this.customerService.getCustomersByBuyerId(1);
      } else if (roleValue === "supplier") {
        customers = await this.customerService.getCustomersBySupplierId(2);
      }
    } else if (storageValue !== "0") {
      customers =
        await this.customerService.getCustomersByStorageId(storageIdNum);
    } else {
      customers = await this.customerService.getAllCustomers();
    }

    return {
      title: "لیست مشتریان",
      description: " خلاصه وضعیت کلی سامانه در ماه اخیر",
      totalCustomers,
      totalProducts,
      totalStorages,
      totalDraftItems,
      customers,
      selectedRole: roleValue,
      selectedStorage: storageValue,
      viewName: "customers",
    };
  }

  @Get("customer/:id")
  @Render("customerDetails")
  async renderCustomerDetails(
    @Param("id") id: string,
    @Query("role") role?: string,
    @Query("storageId") storageId?: string
  ) {
    const customerId = Number(id);
    const totalCustomers = (await this.customerService.getAllCustomers())
      .length;
    const totalProducts = (await this.productService.getProductNames()).length;
    const storages = await this.productService.getStoragesNames();
    const totalStorages = storages.length;
    const totalDraftItems = await this.draftItemRepo.count();

    if (isNaN(customerId)) {
      return {
        errorMessage: "شناسه مشتری نامعتبر است",
        viewName: "customerDetails",
      };
    }

    try {
      const customer = await this.customerService.getCustomerById(customerId);
      if (!customer) {
        return {
          errorMessage: "مشتری پیدا نشد",
          viewName: "customerDetails",
        };
      }

      const products =
        await this.customerService.getCustomerProducts(customerId);
      const roleText = customer.Buyer
        ? "خریدار"
        : customer.Supplier
          ? "تأمین‌کننده"
          : "نامشخص";

      return {
        title: `جزئیات مشتری: ${customer.name}`,
        description: " خلاصه وضعیت کلی سامانه در ماه اخیر",
        totalCustomers,
        totalProducts,
        totalStorages,
        totalDraftItems,
        customer,
        roleText,
        products,
        backUrl: `/view/customers?role=${role || "0"}&storageId=${storageId || "0"}`,
        viewName: "customerDetails",
      };
    } catch (error) {
      console.error("💥 Error in renderCustomerDetails:", error);
      return {
        errorMessage: "خطا در دریافت اطلاعات مشتری",
        viewName: "customerDetails",
      };
    }
  }

  // @Get("debug-cookies")
  // getCookies(@Req() req: RequestWithCookies) {
  //   return {
  //     cookies: req.cookies,
  //   };
  // }
}
