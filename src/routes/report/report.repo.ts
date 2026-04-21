import { Injectable } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { RepairOrderStatus } from 'generated/prisma/enums';
import { PrismaService } from 'src/shared/lib/prisma.service';

@Injectable()
export class ReportRepo {
  constructor(private readonly prismaService: PrismaService) {}

  async getRevenueStats(startDate?: Date, endDate?: Date) {
    const whereClause: Prisma.RepairOrderWhereInput = {
      status: RepairOrderStatus.PAID,
      deleted_at: null,
    };

    if (startDate || endDate) {
      whereClause.paid_at = {};
      if (startDate) whereClause.paid_at.gte = startDate;
      if (endDate) whereClause.paid_at.lte = endDate;
    }

    const result = await this.prismaService.repairOrder.aggregate({
      where: whereClause,
      _sum: { total_amount: true },
      _count: { id: true },
    });

    const topServicesGroup = await this.prismaService.repairOrderService.groupBy(
      {
        by: ['service_id'],
        where: {
          repair_order: whereClause,
        },
        _count: { service_id: true },
        orderBy: {
          _count: { service_id: 'desc' },
        },
        take: 5,
      },
    );

    const topServicesDetails = await this.prismaService.service.findMany({
      where: { id: { in: topServicesGroup.map((g) => g.service_id) } },
      select: { id: true, service_name: true },
    });

    const topServices = topServicesGroup.map((g) => {
      const service = topServicesDetails.find((s) => s.id === g.service_id);
      return {
        service_id: g.service_id,
        service_name: service?.service_name,
        count: g._count.service_id,
      };
    });

    return {
      total_revenue: result._sum.total_amount || 0,
      total_orders: result._count.id || 0,
      top_services: topServices,
    };
  }

  async getTechnicianPerformance(startDate?: Date, endDate?: Date) {
    const whereClause: Prisma.RepairOrderWhereInput = {
      status: RepairOrderStatus.PAID,
      deleted_at: null,
    };

    if (startDate || endDate) {
      whereClause.paid_at = {};
      if (startDate) whereClause.paid_at.gte = startDate;
      if (endDate) whereClause.paid_at.lte = endDate;
    }

    const techGroup = await this.prismaService.repairOrder.groupBy({
      by: ['technician_id'],
      where: whereClause,
      _count: { id: true },
      _sum: { total_amount: true },
      orderBy: { _sum: { total_amount: 'desc' } },
    });

    const techs = await this.prismaService.user.findMany({
      where: { id: { in: techGroup.map((g) => g.technician_id) } },
      select: {
        id: true,
        fullname: true,
        role: { select: { role_name: true } },
      },
    });

    return techGroup.map((g) => {
      const tech = techs.find((t) => t.id === g.technician_id);
      return {
        technician_id: g.technician_id,
        technician_name: tech?.fullname,
        role_name: tech?.role?.role_name,
        total_orders: g._count.id,
        total_revenue: g._sum.total_amount || 0,
      };
    });
  }

  async getInventoryReport() {
    const lowStockParts = await this.prismaService.$queryRaw`
      SELECT id, part_number, part_name, stock_quantity, min_stock_quantity, cost_price
      FROM spare_parts
      WHERE deleted_at IS NULL AND is_active = true AND stock_quantity <= min_stock_quantity
      ORDER BY stock_quantity ASC
    `;

    const inventoryValueResult: any[] = await this.prismaService.$queryRaw`
      SELECT SUM(stock_quantity * cost_price) as total_value
      FROM spare_parts
      WHERE deleted_at IS NULL AND is_active = true AND stock_quantity > 0
    `;

    return {
      low_stock_parts: lowStockParts,
      total_inventory_value: inventoryValueResult[0]?.total_value || 0,
    };
  }

  async getLoyalCustomers(startDate?: Date, endDate?: Date) {
    const whereClause: Prisma.RepairOrderWhereInput = {
      status: RepairOrderStatus.PAID,
      deleted_at: null,
    };

    if (startDate || endDate) {
      whereClause.paid_at = {};
      if (startDate) whereClause.paid_at.gte = startDate;
      if (endDate) whereClause.paid_at.lte = endDate;
    }

    const grouped = await this.prismaService.repairOrder.groupBy({
      by: ['customer_id'],
      where: whereClause,
      _sum: { total_amount: true },
      _count: { id: true },
      orderBy: { _sum: { total_amount: 'desc' } },
    });

    const customers = await this.prismaService.customer.findMany({
      where: { id: { in: grouped.map((g) => g.customer_id) } },
      select: { id: true, customer_name: true, phone: true },
    });

    return grouped.map((g) => {
      const c = customers.find((c) => c.id === g.customer_id);
      return {
        customer_id: g.customer_id,
        customer_name: c?.customer_name,
        phone: c?.phone,
        total_orders: g._count.id,
        total_spent: g._sum.total_amount || 0,
      };
    });
  }

  async getPaidRepairOrders(startDate?: Date, endDate?: Date) {
    const whereClause: Prisma.RepairOrderWhereInput = {
      status: RepairOrderStatus.PAID,
      deleted_at: null,
    };

    if (startDate || endDate) {
      whereClause.paid_at = {};
      if (startDate) whereClause.paid_at.gte = startDate;
      if (endDate) whereClause.paid_at.lte = endDate;
    }

    return this.prismaService.repairOrder.findMany({
      where: whereClause,
      include: {
        customer: { select: { customer_name: true, phone: true } },
        vehicle: { select: { license_plate: true } },
      },
      orderBy: { paid_at: 'desc' },
    });
  }
}
