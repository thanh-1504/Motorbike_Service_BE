import { Injectable } from '@nestjs/common';

import { PrismaService } from 'src/shared/lib/prisma.service';
import { CreateVoucherDto } from './dto/create-voucher.dto';
import { GetVouchersQueryDto } from './dto/get-vouchers-query.dto';
import { UpdateVoucherDto } from './dto/update-voucher.dto';
import { VoucherStatus } from 'generated/prisma/enums';

@Injectable()
export class VoucherRepo {
  constructor(private readonly prismaService: PrismaService) {}

  findById(id: number) {
    return this.prismaService.voucher.findUnique({ where: { id } });
  }

  findByCode(code: string) {
    return this.prismaService.voucher.findUnique({ where: { code } });
  }

  findAllActive(query: GetVouchersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where = {
      status: VoucherStatus.ACTIVE,
      deleted_at: null,
      ...(query.code
        ? { code: { contains: query.code, mode: 'insensitive' as const } }
        : {}),
    };

    return Promise.all([
      this.prismaService.voucher.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      this.prismaService.voucher.count({ where }),
    ]);
  }

  findAll(query: GetVouchersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where = {
      deleted_at: null,
      ...(query.status ? { status: query.status as VoucherStatus } : {}),
      ...(query.code
        ? { code: { contains: query.code, mode: 'insensitive' as const } }
        : {}),
    };

    return Promise.all([
      this.prismaService.voucher.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      this.prismaService.voucher.count({ where }),
    ]);
  }

  create(data: CreateVoucherDto) {
    return this.prismaService.voucher.create({
      data: {
        code: data.code,
        discount_type: data.discount_type,
        discount_value: data.discount_value,
        max_discount: data.max_discount,
        min_order_value: data.min_order_value,
        usage_limit: data.usage_limit,
        start_date: data.start_date,
        end_date: data.end_date,
        conditions_note: data.conditions_note,
      },
    });
  }

  update(id: number, data: UpdateVoucherDto) {
    return this.prismaService.voucher.update({
      where: { id },
      data: {
        ...(data.code !== undefined ? { code: data.code } : {}),
        ...(data.discount_type !== undefined
          ? { discount_type: data.discount_type }
          : {}),
        ...(data.discount_value !== undefined
          ? { discount_value: data.discount_value }
          : {}),
        ...(data.max_discount !== undefined
          ? { max_discount: data.max_discount }
          : {}),
        ...(data.min_order_value !== undefined
          ? { min_order_value: data.min_order_value }
          : {}),
        ...(data.usage_limit !== undefined
          ? { usage_limit: data.usage_limit }
          : {}),
        ...(data.start_date !== undefined ? { start_date: data.start_date } : {}),
        ...(data.end_date !== undefined ? { end_date: data.end_date } : {}),
        ...(data.conditions_note !== undefined
          ? { conditions_note: data.conditions_note }
          : {}),
      },
    });
  }

  softDelete(id: number) {
    return this.prismaService.voucher.update({
      where: { id },
      data: {
        status: VoucherStatus.DISABLED,
        deleted_at: new Date(),
      },
    });
  }
}
