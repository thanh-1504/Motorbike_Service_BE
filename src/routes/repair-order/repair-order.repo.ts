import { Injectable } from '@nestjs/common';
import { RepairOrderStatus } from 'generated/prisma/enums';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { GetRepairOrdersQueryDto } from './dto/get-repair-orders-query.dto';

const REPAIR_ORDER_INCLUDE = {
  services: {
    include: { service: true },
  },
  items: {
    include: { spare_part: true },
  },
  warranties: true,
  review: true,
  voucher: true,
  vehicle: true,
} as const;

@Injectable()
export class RepairOrderRepo {
  constructor(private readonly prismaService: PrismaService) {}

  findByCustomer(customerId: number, query: GetRepairOrdersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where = {
      customer_id: customerId,
      deleted_at: null,
      ...(query.status
        ? { status: query.status as RepairOrderStatus }
        : {}),
    };

    return Promise.all([
      this.prismaService.repairOrder.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: REPAIR_ORDER_INCLUDE,
      }),
      this.prismaService.repairOrder.count({ where }),
    ]);
  }

  findByIdAndCustomer(id: number, customerId: number) {
    return this.prismaService.repairOrder.findFirst({
      where: { id, customer_id: customerId, deleted_at: null },
      include: REPAIR_ORDER_INCLUDE,
    });
  }

  findById(id: number) {
    return this.prismaService.repairOrder.findUnique({
      where: { id },
      select: { id: true, customer_id: true, status: true, deleted_at: true },
    });
  }

  findReviewByRepairOrderId(repairOrderId: number) {
    return this.prismaService.review.findUnique({
      where: { repair_order_id: repairOrderId },
    });
  }

  createReview(data: {
    repairOrderId: number;
    customerId: number;
    dto: CreateReviewDto;
  }) {
    return this.prismaService.review.create({
      data: {
        repair_order_id: data.repairOrderId,
        customer_id: data.customerId,
        rating: data.dto.rating,
        comment: data.dto.comment,
      },
    });
  }
}
