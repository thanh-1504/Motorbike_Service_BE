import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { CreateComboDto } from './dto/create-combo.dto';
import { GetCombosQueryDto } from './dto/get-combos-query.dto';

const COMBO_INCLUDE = {
  combo_services: {
    include: {
      service: {
        include: { prices: true },
      },
    },
  },
} as const;

@Injectable()
export class ComboRepo {
  constructor(private readonly prismaService: PrismaService) {}

  findById(id: number) {
    return this.prismaService.combo.findUnique({
      where: { id },
      include: COMBO_INCLUDE,
    });
  }

  findAllActive(query: GetCombosQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where = {
      is_active: true,
      deleted_at: null,
      ...(query.combo_name
        ? {
            combo_name: {
              contains: query.combo_name,
              mode: 'insensitive' as const,
            },
          }
        : {}),
    };

    return Promise.all([
      this.prismaService.combo.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: COMBO_INCLUDE,
      }),
      this.prismaService.combo.count({ where }),
    ]);
  }

  findServicesByIds(ids: number[]) {
    return this.prismaService.service.findMany({
      where: { id: { in: ids }, deleted_at: null },
    });
  }

  createWithServices(data: CreateComboDto) {
    const { serviceIds, ...comboFields } = data;

    return this.prismaService.$transaction(async (tx) => {
      const created = await tx.combo.create({
        data: {
          combo_name: comboFields.combo_name,
          description: comboFields.description,
          image_url: comboFields.image_url,
          combo_price: comboFields.combo_price,
        },
      });

      await tx.comboService.createMany({
        data: serviceIds.map((serviceId) => ({
          combo_id: created.id,
          service_id: serviceId,
        })),
      });

      return tx.combo.findUniqueOrThrow({
        where: { id: created.id },
        include: COMBO_INCLUDE,
      });
    });
  }

  updateWithServices(
    id: number,
    data: {
      combo_name?: string;
      description?: string;
      image_url?: string;
      combo_price?: number;
      serviceIds?: number[];
    },
  ) {
    const { serviceIds, ...comboFields } = data;
    const hasBaseFields = Object.values(comboFields).some((v) => v !== undefined);

    return this.prismaService.$transaction(async (tx) => {
      if (hasBaseFields) {
        await tx.combo.update({
          where: { id },
          data: {
            ...(comboFields.combo_name !== undefined
              ? { combo_name: comboFields.combo_name }
              : {}),
            ...(comboFields.description !== undefined
              ? { description: comboFields.description }
              : {}),
            ...(comboFields.image_url !== undefined
              ? { image_url: comboFields.image_url }
              : {}),
            ...(comboFields.combo_price !== undefined
              ? { combo_price: comboFields.combo_price }
              : {}),
          },
        });
      }

      if (serviceIds && serviceIds.length > 0) {
        await tx.comboService.deleteMany({ where: { combo_id: id } });
        await tx.comboService.createMany({
          data: serviceIds.map((serviceId) => ({
            combo_id: id,
            service_id: serviceId,
          })),
        });
      }

      return tx.combo.findUniqueOrThrow({
        where: { id },
        include: COMBO_INCLUDE,
      });
    });
  }

  softDelete(id: number) {
    return this.prismaService.combo.update({
      where: { id },
      data: {
        is_active: false,
        deleted_at: new Date(),
      },
      include: COMBO_INCLUDE,
    });
  }
}
