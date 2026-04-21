import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { CreateSparePartDto } from './dto/create-spare-part.dto';
import { GetSparePartsQueryDto } from './dto/get-spare-parts-query.dto';
import { UpdateSparePartDto } from './dto/update-spare-part.dto';

const SPARE_PART_INCLUDE = {
  stock_entries: {
    orderBy: { created_at: 'desc' as const },
  },
} as const;

@Injectable()
export class SparePartRepo {
  constructor(private readonly prismaService: PrismaService) {}

  findById(id: number) {
    return this.prismaService.sparePart.findUnique({
      where: { id },
      include: SPARE_PART_INCLUDE,
    });
  }

  findByPartNumber(partNumber: string) {
    return this.prismaService.sparePart.findUnique({
      where: { part_number: partNumber },
    });
  }

  findAllActive(query: GetSparePartsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where = {
      is_active: true,
      deleted_at: null,
      ...(query.part_name
        ? {
            part_name: {
              contains: query.part_name,
              mode: 'insensitive' as const,
            },
          }
        : {}),
      ...(query.part_number
        ? {
            part_number: {
              contains: query.part_number,
              mode: 'insensitive' as const,
            },
          }
        : {}),
    };

    return Promise.all([
      this.prismaService.sparePart.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: SPARE_PART_INCLUDE,
      }),
      this.prismaService.sparePart.count({ where }),
    ]);
  }

  create(data: CreateSparePartDto) {
    return this.prismaService.sparePart.create({
      data: {
        part_number: data.part_number,
        part_name: data.part_name,
        description: data.description,
        stock_quantity: data.stock_quantity ?? 0,
        min_stock_quantity: data.min_stock_quantity ?? 5,
        cost_price: data.cost_price,
        selling_price: data.selling_price,
        unit: data.unit ?? 'cái',
      },
      include: SPARE_PART_INCLUDE,
    });
  }

  addStock(data: {
    sparePartId: number;
    quantity: number;
    costPrice: number;
    supplierNote?: string;
    createdBy: number;
  }) {
    return this.prismaService.$transaction(async (tx) => {
      const entry = await tx.stockEntry.create({
        data: {
          spare_part_id: data.sparePartId,
          quantity: data.quantity,
          cost_price: data.costPrice,
          supplier_note: data.supplierNote,
          created_by: data.createdBy,
        },
      });

      const updated = await tx.sparePart.update({
        where: { id: data.sparePartId },
        data: {
          stock_quantity: { increment: data.quantity },
        },
        include: SPARE_PART_INCLUDE,
      });

      return { entry, sparePart: updated };
    });
  }

  update(id: number, data: UpdateSparePartDto) {
    return this.prismaService.sparePart.update({
      where: { id },
      data: {
        ...(data.part_number !== undefined
          ? { part_number: data.part_number }
          : {}),
        ...(data.part_name !== undefined ? { part_name: data.part_name } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.min_stock_quantity !== undefined
          ? { min_stock_quantity: data.min_stock_quantity }
          : {}),
        ...(data.cost_price !== undefined ? { cost_price: data.cost_price } : {}),
        ...(data.selling_price !== undefined
          ? { selling_price: data.selling_price }
          : {}),
        ...(data.unit !== undefined ? { unit: data.unit } : {}),
      },
      include: SPARE_PART_INCLUDE,
    });
  }

  softDelete(id: number) {
    return this.prismaService.sparePart.update({
      where: { id },
      data: {
        is_active: false,
        deleted_at: new Date(),
      },
      include: SPARE_PART_INCLUDE,
    });
  }
}
