import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { GetReportQueryDto } from './dto/get-report-query.dto';
import { ReportService } from './report.service';

@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('revenue')
  getRevenue(@Query() query: GetReportQueryDto) {
    return this.reportService.getRevenue(query);
  }

  @Get('technician-performance')
  getTechnicianPerformance(@Query() query: GetReportQueryDto) {
    return this.reportService.getTechnicianPerformance(query);
  }

  @Get('inventory')
  getInventoryReport() {
    return this.reportService.getInventoryReport();
  }

  @Get('loyal-customers')
  getLoyalCustomers(@Query() query: GetReportQueryDto) {
    return this.reportService.getLoyalCustomers(query);
  }

  @Get('export-revenue')
  exportRevenueExcel(
    @Query() query: GetReportQueryDto,
    @Res() res: Response,
  ) {
    return this.reportService.exportRevenueExcel(query, res);
  }
}
