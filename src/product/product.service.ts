import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DraftItemsEntity } from "src/Modules/Entity/MySql/draft-items.entity";
import { ProductsEntity } from "src/Modules/Entity/MySql/products.entity";
import { StoragesEntity } from "src/Modules/Entity/MySql/storages.entity";
import { Repository, DeepPartial } from "typeorm";
import { UserEntity } from "src/Modules/Entity/MySql/user.entity";
import { DraftsEntity } from "src/Modules/Entity/MySql/drafts.entity";
import { CreateProductWithTokenDto } from "src/Modules/DTOs/product.dto";
import { JwtService } from "src/Modules/Jwt/jwt.service";

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(ProductsEntity)
    private readonly productRepository: Repository<ProductsEntity>,

    @InjectRepository(StoragesEntity)
    private readonly storagesRepository: Repository<StoragesEntity>,

    @InjectRepository(DraftItemsEntity)
    private readonly DraftItemsRepository: Repository<DraftItemsEntity>,

    @InjectRepository(DraftsEntity)
    private readonly DraftsRepository: Repository<DraftsEntity>,

    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

    private readonly jwtService: JwtService
  ) {}

  async getProductNames() {
    const products = await this.productRepository.find({
      select: {
        ProductId: true,
        Name: true,
      },
    });

    return products.map((p) => ({
      ProductId: p.ProductId,
      Name: p.Name,
    }));
  }

  async getStoragesNames() {
    const storages = await this.storagesRepository.find({
      select: { StorageId: true, Name: true },
    });

    return storages.map((s, index) => ({
      StorageId: s.StorageId,
      Name: s.Name,
      RowNumber: index + 1,
    }));
  }

  async getAllProductsByStorage({ storageId }: { storageId: number | "all" }) {
    const whereClause =
      storageId === "all" ? {} : { draft: { StorageId: storageId } };

    const draftItems = await this.DraftItemsRepository.find({
      relations: ["product", "draft"],
      where: whereClause,
      order: { DraftItemId: "ASC" },
    });

    const productMap = new Map<number, DraftItemsEntity[]>();

    for (const item of draftItems) {
      if (!productMap.has(item.ProductId)) {
        productMap.set(item.ProductId, []);
      }
      productMap.get(item.ProductId)!.push(item);
    }

    type InventoryReport = {
      RowNumber: number;
      ProductName: string;
      Code: string;
      InventoryQty: number;
    };

    const result: InventoryReport[] = [];
    let rowNumber = 1;

    for (const [productId, items] of productMap.entries()) {
      const inventoryQty =
        items.length === 1
          ? Number(items[0].QtyOut)
          : Number(items[items.length - 1].QtyOut);

      const productName = items[0].product ? items[0].product.Name : "نامشخص";
      const code = items[0].product ? items[0].product.Code : "";

      result.push({
        RowNumber: rowNumber++,
        ProductName: productName,
        Code: code,
        InventoryQty: inventoryQty,
      });
    }

    return result;
  }

  async getQtyReportById(productId: number) {
    const product = await this.productRepository.findOne({
      select: {
        ProductId: true,
        Code: true,
        Name: true,
      },
      where: { ProductId: productId },
    });

    if (!product) throw new NotFoundException("محصولی با این شناسه یافت نشد");

    const draftItems = await this.DraftItemsRepository.find({
      where: { ProductId: productId },
      relations: ["draft", "draft.kind"],
      order: { DraftItemId: "ASC" },
    });

    if (!draftItems || draftItems.length === 0) {
      return {
        ProductId: product.ProductId,
        Code: product.Code,
        Name: product.Name,
        totalIn: 0,
        totalOut: 0,
        operations: [],
      };
    }

    let totalIn: number;
    let totalOut: number;
    const operations: Array<{ Qty: number; KindName: string }> = [];

    if (draftItems.length === 1) {
      totalIn = Number(draftItems[0].QtyIn ?? 0);
      totalOut = Number(draftItems[0].QtyOut ?? 0);

      draftItems.forEach((item) => {
        operations.push({
          Qty:
            item.draft?.KindId === 3
              ? 0
              : Math.abs(Number(item.Qty ?? 0) || Number(item.QtyOut ?? 0)),
          KindName: item.draft?.kind?.KindName || "نامشخص",
        });
      });
    } else {
      totalIn = Number(draftItems[0].QtyIn ?? 0);
      totalOut = Number(draftItems[draftItems.length - 1].QtyOut ?? 0);

      draftItems.forEach((item) => {
        operations.push({
          Qty: item.draft?.KindId === 3 ? 0 : Math.abs(Number(item.Qty ?? 0)),
          KindName: item.draft?.kind?.KindName || "نامشخص",
        });
      });
    }

    return {
      ProductId: product.ProductId,
      Code: product.Code,
      Name: product.Name,
      totalIn,
      totalOut,
      operations,
    };
  }

  async createEntry(dto: CreateProductWithTokenDto, token: string) {
    const { StorageId, ProductName, QtyIn, FeeEnter } = dto;
    const accessToken = token.split(" ")[1];
    const payload = await this.jwtService.verifyAccessToken(accessToken);
    const userId = payload.userId;
    
    // 1. پیدا کردن یا ساختن کالا
    let product = await this.productRepository.findOne({
      where: { Name: ProductName },
    });
    let isNewProduct = false;

    if (!product) {
      const newProduct: DeepPartial<ProductsEntity> = {
        Name: ProductName,
        IsOutOfDate: false,
        MinQty: 0,
        MaxQty: 0,
        Ratio: 1,
        Qty: QtyIn,
        QtySec: 0,
        Fee: FeeEnter,
        FeeExit: 0,
        IsNoRatio: false,
        EnExpireDate: new Date(),
        CreateDate: new Date(),
        LastModifyDate: new Date(),
        Code: "",
        Barcode: "",
        Description: "",
        Photo: "",
        MetaKeywords: "",
        BatchNumber: "",
        UnitId: undefined,
        UnitSecondaryId: undefined,
        CategoryOneId: undefined,
        CategoryTwoId: undefined,
        CategoryThreeId: undefined,
      };

      product = this.productRepository.create(newProduct);
      await this.productRepository.save(product);
      isNewProduct = true;
    }

    // 2. ساختن Draft
    const draftNo = await this.generateNextDraftNo(StorageId);
    const draft = this.DraftsRepository.create({
      StorageId: dto.StorageId,
      KindId: 6,
      TransferYearId: 3,
      FinanceState: 1,
      State: 1,
      CustomerId: undefined,
      FinalDate: new Date(),
      FinanceDate: new Date(),
      DraftNo: draftNo,
      Emailed: false,
      FinanceEmailed: false,
      TotalPrice: 0,
      DiscountPrice: 0,
      DeliveryPrice: 0,
      IsContradiction: false,
      DraftStep: 1,
      CreateDate: new Date(),
    });
    await this.DraftsRepository.save(draft);

    // 3. ساختن DraftItem
    const draftItem = this.DraftItemsRepository.create({
      DraftId: draft.DraftId,
      ProductId: product!.ProductId,
      QtyIn,
      QtyOut: QtyIn,
      Qty: QtyIn,
      QtyInSecond: 0,
      QtyOutSecond: 0,
      QtySecond: 0,
      Remaining: QtyIn,
      RemainingSecond: 0,
      FeeEnter,
      FeeExit: 0,
      PriceBeforeDiscount: 0,
      Discount: 0,
      PriceAfterDiscount: 0,
      Tax: 0,
      TotalPrice: 0,
      TotalPriceOther: 0,
      FinanceDate: new Date(),
      EnExpireDate: undefined,
      BatchNumber: "",
      ProductDescription: "",
    });

    await this.DraftItemsRepository.save(draftItem);

    // 4. آپدیت موجودی
    product!.Qty = (product!.Qty || 0) + QtyIn;
    await this.productRepository.save(product!);

    // 5. لاگ ساده
    console.log(
      isNewProduct
        ? `✅ محصول جدید ساخته شد: ${ProductName}`
        : `🔄 محصول آپدیت شد: ${ProductName}`
    );

    return { success: true, draftId: draft.DraftId };
  }

  private async generateNextDraftNo(StorageId: number): Promise<number> {
    const lastDraft = await this.DraftsRepository.findOne({
      where: { StorageId },
      order: { DraftNo: "DESC" },
    });

    return lastDraft ? lastDraft.DraftNo + 1 : 1;
  }
}
