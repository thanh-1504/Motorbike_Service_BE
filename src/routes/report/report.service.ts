import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import type { Response } from 'express';
import { GetReportQueryDto } from './dto/get-report-query.dto';
import { ReportRepo } from './report.repo';

@Injectable()
export class ReportService {
  constructor(private readonly reportRepo: ReportRepo) {}

  async getRevenue(query: GetReportQueryDto) {
    const data = await this.reportRepo.getRevenueStats(
      query.startDate,
      query.endDate,
    );
    return { data };
  }

  async getTechnicianPerformance(query: GetReportQueryDto) {
    const data = await this.reportRepo.getTechnicianPerformance(
      query.startDate,
      query.endDate,
    );
    return { data };
  }

  async getInventoryReport() {
    const data = await this.reportRepo.getInventoryReport();
    return { data };
  }

  async getLoyalCustomers(query: GetReportQueryDto) {
    const data = await this.reportRepo.getLoyalCustomers(
      query.startDate,
      query.endDate,
    );
    return { data };
  }

  async exportRevenueExcel(query: GetReportQueryDto, res: Response) {
    const orders = await this.reportRepo.getPaidRepairOrders(
      query.startDate,
      query.endDate,
    );
    const revenueStats = await this.reportRepo.getRevenueStats(
      query.startDate,
      query.endDate,
    );

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Doanh thu');

    sheet.addRow(['TỔNG QUAN DOANH THU']);
    sheet.addRow([
      'Từ ngày:',
      query.startDate ? query.startDate.toISOString() : 'Tất cả',
    ]);
    sheet.addRow([
      'Đến ngày:',
      query.endDate ? query.endDate.toISOString() : 'Tất cả',
    ]);
    sheet.addRow(['Tổng doanh thu:', Number(revenueStats.total_revenue)]);
    sheet.addRow(['Tổng số phiếu:', revenueStats.total_orders]);
    sheet.addRow([]);

    sheet.addRow(['CHI TIẾT PHIẾU SỬA CHỮA']);
    sheet.addRow([
      'Mã Phiếu',
      'Khách Hàng',
      'SĐT',
      'Biển Số',
      'Ngày Thanh Toán',
      'Tổng Tiền',
    ]);

    for (const order of orders) {
      sheet.addRow([
        order.id,
        order.customer.customer_name,
        order.customer.phone,
        order.vehicle.license_plate,
        order.paid_at ? order.paid_at.toISOString() : '',
        Number(order.total_amount),
      ]);
    }

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=' + 'revenue_report.xlsx',
    );

    await workbook.xlsx.write(res);
    res.end();
  }
}
