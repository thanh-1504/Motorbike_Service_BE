import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { VehicleType } from 'generated/prisma/enums';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { GetServicesQueryDto } from './dto/get-services-query.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Injectable()
export class ServiceService {
  constructor(private readonly prismaService: PrismaService) {}

  private async findExistingService(id: number) {
    const service = await this.prismaService.service.findUnique({
      where: { id },
      include: { prices: true },
    });

    if (!service) {
      throw new NotFoundException(`Service with id ${id} was not found`);
    }
    return service;
  }

  async create(createServiceDto: CreateServiceDto) {
    const service = await this.prismaService.$transaction(async (tx) => {
      const createdService = await tx.service.create({
        data: {
          service_name: createServiceDto.service_name,
          duration_minutes: createServiceDto.duration_minutes,
          image_url: createServiceDto.image_url,
        },
      });

      await tx.servicePrice.createMany({
        data: [
          {
            service_id: createdService.id,
            vehicle_type: VehicleType.XE_SO,
            price: createServiceDto.price_manual,
          },
          {
            service_id: createdService.id,
            vehicle_type: VehicleType.XE_TAY_GA,
            price: createServiceDto.price_scooter,
          },
          {
            service_id: createdService.id,
            vehicle_type: VehicleType.PKL,
            price: createServiceDto.price_pkl,
          },
        ],
      });
      return tx.service.findUniqueOrThrow({
        where: { id: createdService.id },
        include: { prices: true },
      });
    });

    return {
      data: service,
    };
  }

  // ── Public (customer-facing) ─────────────────────────────────────────────

  async findAllPublic(query: GetServicesQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where = {
      is_active: true,
      deleted_at: null,
      ...(query.service_name
        ? {
            service_name: {
              contains: query.service_name,
              mode: 'insensitive' as const,
            },
          }
        : {}),
    };

    const [services, total] = await Promise.all([
      this.prismaService.service.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          service_name: true,
          description: true,
          image_url: true,
          duration_minutes: true,
          prices: true,
        },
      }),
      this.prismaService.service.count({ where }),
    ]);

    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit) || 1,
      data: services,
    };
  }

  async findOnePublic(id: number) {
    const service = await this.prismaService.service.findUnique({
      where: { id },
      select: {
        id: true,
        service_name: true,
        description: true,
        image_url: true,
        duration_minutes: true,
        is_active: true,
        deleted_at: true,
        prices: true,
      },
    });

    if (!service || !service.is_active || service.deleted_at) {
      throw new NotFoundException(`Service with id ${id} was not found`);
    }

    const { is_active: _, deleted_at: __, ...publicService } = service;
    return { data: publicService };
  }

  // ── Admin ─────────────────────────────────────────────────────────────────

  async findAll(query: GetServicesQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const where = {
      deleted_at: null,
      ...(query.service_name
        ? {
            service_name: {
              contains: query.service_name,
              mode: 'insensitive' as const,
            },
          }
        : {}),
    };

    const [services, total] = await Promise.all([
      this.prismaService.service.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: { prices: true },
      }),
      this.prismaService.service.count({ where }),
    ]);

    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit) || 1,
      data: services,
    };
  }

  async update(id: number, updateServiceDto: UpdateServiceDto) {
    await this.findExistingService(id);
    const hasBaseFields =
      updateServiceDto.service_name !== undefined ||
      updateServiceDto.duration_minutes !== undefined ||
      updateServiceDto.image_url !== undefined;

    const hasPriceFields =
      updateServiceDto.price_manual !== undefined ||
      updateServiceDto.price_scooter !== undefined ||
      updateServiceDto.price_pkl !== undefined;

    if (!hasBaseFields && !hasPriceFields) {
      throw new UnprocessableEntityException(
        'At least one field must be provided for update',
      );
    }

    const updatedService = await this.prismaService.$transaction(async (tx) => {
      if (hasBaseFields) {
        await tx.service.update({
          where: { id },
          data: {
            ...(updateServiceDto.service_name !== undefined
              ? { service_name: updateServiceDto.service_name }
              : {}),
            ...(updateServiceDto.duration_minutes !== undefined
              ? { duration_minutes: updateServiceDto.duration_minutes }
              : {}),
            ...(updateServiceDto.image_url !== undefined
              ? { image_url: updateServiceDto.image_url }
              : {}),
          },
        });
      }

      if (updateServiceDto.price_manual !== undefined) {
        await tx.servicePrice.upsert({
          where: {
            service_id_vehicle_type: {
              service_id: id,
              vehicle_type: VehicleType.XE_SO,
            },
          },
          update: { price: updateServiceDto.price_manual },
          create: {
            service_id: id,
            vehicle_type: VehicleType.XE_SO,
            price: updateServiceDto.price_manual,
          },
        });
      }

      if (updateServiceDto.price_scooter !== undefined) {
        await tx.servicePrice.upsert({
          where: {
            service_id_vehicle_type: {
              service_id: id,
              vehicle_type: VehicleType.XE_TAY_GA,
            },
          },
          update: { price: updateServiceDto.price_scooter },
          create: {
            service_id: id,
            vehicle_type: VehicleType.XE_TAY_GA,
            price: updateServiceDto.price_scooter,
          },
        });
      }

      if (updateServiceDto.price_pkl !== undefined) {
        await tx.servicePrice.upsert({
          where: {
            service_id_vehicle_type: {
              service_id: id,
              vehicle_type: VehicleType.PKL,
            },
          },
          update: { price: updateServiceDto.price_pkl },
          create: {
            service_id: id,
            vehicle_type: VehicleType.PKL,
            price: updateServiceDto.price_pkl,
          },
        });
      }

      return tx.service.findUniqueOrThrow({
        where: { id },
        include: { prices: true },
      });
    });

    return {
      data: updatedService,
    };
  }

  async remove(id: number) {
    await this.findExistingService(id);
    const linkedRepairOrderServiceCount =
      await this.prismaService.repairOrderService.count({
        where: { service_id: id },
      });

    if (linkedRepairOrderServiceCount > 0) {
      const service = await this.prismaService.service.update({
        where: { id },
        data: {
          is_active: false,
          deleted_at: new Date(),
        },
        include: { prices: true },
      });

      return {
        message: 'Service was soft deleted because it is used in repair orders',
        data: service,
      };
    }

    await this.prismaService.$transaction(async (tx) => {
      await tx.comboService.deleteMany({
        where: { service_id: id },
      });
      await tx.servicePrice.deleteMany({
        where: { service_id: id },
      });
      await tx.service.delete({
        where: { id },
      });
    });

    return {
      message: 'Service was permanently deleted',
    };
  }
}
