import { Controller, Get } from '@nestjs/common';
import { ReportService } from './report.service';

@Controller('report')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('customer-stats')
  getCustomerStats() {
    return this.reportService.getCustomerStats();
  }

  @Get('storage-stats')
  getStorageStats() {
    return this.reportService.getStorageStats();
  }

  @Get('product-stats')
  getProductStats() {
    return this.reportService.getProductStats();
  }

  @Get('draftitems-stats')
  getDraftItemsStats() {
    return this.reportService.getDraftItemsStats();
  }
}