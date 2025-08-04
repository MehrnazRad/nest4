import { Controller, Get, Query, BadRequestException, Param, NotFoundException } from '@nestjs/common';
import { CustomerService } from './customer.service';

@Controller('customer')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  // دریافت گزارش مشتری‌ها بر اساس نقش
  @Get('report')
  async getCustomerReport(@Query('role') role: string) {
    if (role === '1') {
      return await this.customerService.getCustomersByBuyerId(1);
    }

    if (role === '2') {
      return await this.customerService.getCustomersBySupplierId(2);
    }

    return await this.customerService.getAllCustomers();
  }

  // دریافت مشتری‌ها با نقش و انبار
  @Get('by-role-and-storage')
  async getByRoleAndStorage(
    @Query('role') role: 'buyer' | 'supplier',
    @Query('storageId') storageId: string,
  ) {
    const id = Number(storageId);
    if (isNaN(id)) {
      throw new BadRequestException('storageId باید عدد باشد');
    }

    return this.customerService.getCustomersByRoleAndStorage(role, id);
  }

  // دریافت مشتری‌ها فقط با انبار
  @Get('by-storage')
  async getByStorage(@Query('storageId') storageId: string) {
    const id = Number(storageId);
    if (isNaN(id)) {
      throw new BadRequestException('storageId باید عدد باشد');
    }

    return this.customerService.getCustomersByStorageId(id);
  }

  // دریافت کالاهای یک مشتری
  @Get('products')
  async getCustomerProducts(@Query('customerId') customerId: string) {
    const id = Number(customerId);
    if (isNaN(id)) {
      throw new BadRequestException('customerId باید عدد باشد');
    }

    return this.customerService.getCustomerProducts(id);
  }

    @Get(':id')
  async getCustomerById(@Param('id') id: string) {
    const customerId = Number(id);
    if (isNaN(customerId)) {
      throw new NotFoundException('شناسه مشتری نامعتبر است');
    }

    const customer = await this.customerService.getCustomerById(customerId);
    if (!customer) {
      throw new NotFoundException('مشتری پیدا نشد');
    }
    return customer;
  }
}
