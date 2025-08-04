import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { CustomersEntity } from 'src/Modules/Entity/MySql/customers.entity';
import { StoragesEntity } from 'src/Modules/Entity/MySql/storages.entity';
import { ProductsEntity } from 'src/Modules/Entity/MySql/products.entity';
import { DraftItemsEntity } from 'src/Modules/Entity/MySql/draft-items.entity';

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(CustomersEntity)
    private readonly customerRepo: Repository<CustomersEntity>,
    @InjectRepository(StoragesEntity)
    private readonly storageRepo: Repository<StoragesEntity>,
    @InjectRepository(ProductsEntity)
    private readonly productRepo: Repository<ProductsEntity>,
    @InjectRepository(DraftItemsEntity)
    private readonly draftItemRepo: Repository<DraftItemsEntity>,
  ) {}

  private getOneMonthRange(): { start: Date; end: Date } {
    const now = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(now.getMonth() - 1);
    return { start: oneMonthAgo, end: now };
  }

  async getCustomerStats() {
    const { start, end } = this.getOneMonthRange();
    const totalCustomers = await this.customerRepo.count({
      where: { CreateDate: Between(start, end) },
    });
    return { totalCustomers };
  }

  async getStorageStats() {
    const { start, end } = this.getOneMonthRange();
    const totalStorages = await this.storageRepo.count({
      where: { CreateDate: Between(start, end) },
    });
    return { totalStorages };
  }

  async getProductStats() {
    const { start, end } = this.getOneMonthRange();
    const totalProducts = await this.productRepo.count({
      where: { CreateDate: Between(start, end) },
    });

    const totalQty = await this.productRepo
      .createQueryBuilder('p')
      .where('p.CreateDate BETWEEN :start AND :end', { start, end })
      .select('SUM(p.Qty)', 'sum')
      .getRawOne();

    return {
      totalProducts,
      totalQty: parseFloat(totalQty.sum || '0'),
    };
  }

  async getDraftItemsStats() {
    const { start, end } = this.getOneMonthRange();

    const result = await this.draftItemRepo
      .createQueryBuilder('d')
      .where('d.FinanceDate BETWEEN :start AND :end', { start, end })
      .select([
        'SUM(d.QtyIn) AS totalIn',
        'SUM(d.QtyOut) AS totalOut',
        'SUM(d.PriceBeforeDiscount) AS priceBeforeDiscount',
        'SUM(d.PriceAfterDiscount) AS priceAfterDiscount',
        'SUM(d.Tax) AS totalTax',
        'SUM(d.TotalPrice) AS totalPrice',
      ])
      .getRawOne();

    return Object.fromEntries(
      Object.entries(result).map(([key, value]) => [key, parseFloat(String(value || '0'))])
    );
  }
}
