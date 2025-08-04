import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CustomersEntity } from 'src/Modules/Entity/MySql/customers.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(CustomersEntity)
    private readonly customerRepository: Repository<CustomersEntity>,
  ) {}

  async getAllCustomers(): Promise<{ id: number; name: string; phone: string; address: string }[]> {
    const customers = await this.customerRepository.find({
      select: ['CustomerId', 'Name', 'PhoneNumber', 'Address'],
    });

    return customers.map(c => ({
      id: c.CustomerId,
      name: c.Name,
      phone: c.PhoneNumber,
      address: c.Address,
    }));
  }

  async getCustomersByBuyerId(_: number): Promise<{ id: number; name: string; phone: string; address: string }[]> {
    const customers = await this.customerRepository.find({
      where: { Buyer: true },
      select: ['CustomerId', 'Name', 'PhoneNumber', 'Address'],
    });

    return customers.map(c => ({
      id: c.CustomerId,
      name: c.Name,
      phone: c.PhoneNumber,
      address: c.Address,
    }));
  }

  async getCustomersBySupplierId(_: number): Promise<{ id: number; name: string; phone: string; address: string }[]> {
    const customers = await this.customerRepository.find({
      where: { Supplier: true },
      select: ['CustomerId', 'Name', 'PhoneNumber', 'Address'],
    });

    return customers.map(c => ({
      id: c.CustomerId,
      name: c.Name,
      phone: c.PhoneNumber,
      address: c.Address,
    }));
  }

  async getCustomersByRoleAndStorage(
    role: 'buyer' | 'supplier',
    storageId: number,
  ): Promise<{ id: number; name: string; phone: string; address: string }[]> {
    const whereCondition: any = {
      StorageId: storageId,
      [role === 'buyer' ? 'Buyer' : 'Supplier']: true,
    };

    const customers = await this.customerRepository.find({
      where: whereCondition,
      select: ['CustomerId', 'Name', 'PhoneNumber', 'Address'],
    });

    return customers.map(c => ({
      id: c.CustomerId,
      name: c.Name,
      phone: c.PhoneNumber,
      address: c.Address,
    }));
  }

  async getCustomersByStorageId(storageId: number): Promise<{ id: number; name: string; phone: string; address: string }[]> {
    const customers = await this.customerRepository.find({
      where: { StorageId: storageId },
      select: ['CustomerId', 'Name', 'PhoneNumber', 'Address'],
    });

    return customers.map(c => ({
      id: c.CustomerId,
      name: c.Name,
      phone: c.PhoneNumber,
      address: c.Address,
    }));
  }

async getCustomerById(id: number): Promise<{
  id: number;
  name: string;
  phone: string;
  address: string;
  Buyer: boolean;
  Supplier: boolean;
} | null> {
  const customer = await this.customerRepository.findOne({
    where: { CustomerId: id },
    select: ['CustomerId', 'Name', 'PhoneNumber', 'Address', 'Buyer', 'Supplier'],
  });

  if (!customer) return null;

  return {
    id: customer.CustomerId,
    name: customer.Name,
    phone: customer.PhoneNumber,
    address: customer.Address,
    Buyer: customer.Buyer,
    Supplier: customer.Supplier,
  };
}




async getCustomerProducts(customerId: number): Promise<{ productId: number; productName: string; qty: number }[]> {
  const customer = await this.customerRepository.findOne({
    where: { CustomerId: customerId },
    relations: ['drafts', 'drafts.draftItems', 'drafts.draftItems.product'],
  });

  if (!customer || !customer.drafts) return [];

  const productMap = new Map<number, { name: string; qty: number }>();

  for (const draft of customer.drafts) {
    for (const item of draft.draftItems || []) {
      const product = item.product;
      if (!product) continue;

      const id = product.ProductId;
      const name = product.Name;
      const qty = Math.abs(Number(item.Qty || 0)); // ✅ مثبت‌سازی مقدار qty

      if (productMap.has(id)) {
        productMap.get(id)!.qty += qty;
      } else {
        productMap.set(id, { name, qty });
      }
    }
  }

  return Array.from(productMap.entries()).map(([productId, { name, qty }]) => ({
    productId,
    productName: name,
    qty,
  }));
}

}
