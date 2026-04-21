import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { CreateWorkShiftDto } from './dto/create-work-shift.dto';
import { UpdateWorkShiftDto } from './dto/update-work-shift.dto';
import { UpsertSystemConfigDto } from './dto/upsert-system-config.dto';

@Injectable()
export class SystemConfigRepo {
  constructor(private readonly prismaService: PrismaService) {}

  // --- SystemConfig ---
  findAllConfigs() {
    return this.prismaService.systemConfig.findMany({
      where: { deleted_at: null },
      orderBy: { config_key: 'asc' },
    });
  }

  findConfigByKey(config_key: string) {
    return this.prismaService.systemConfig.findFirst({
      where: { config_key, deleted_at: null },
    });
  }

  upsertConfig(config_key: string, data: UpsertSystemConfigDto) {
    return this.prismaService.systemConfig.upsert({
      where: { config_key },
      update: {
        config_value: data.config_value,
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        deleted_at: null, // restore nếu đã bị soft-delete
      },
      create: {
        config_key,
        config_value: data.config_value,
        description: data.description,
      },
    });
  }

  // --- WorkShiftCapacity ---
  findAllShifts() {
    return this.prismaService.workShiftCapacity.findMany({
      orderBy: [{ day_of_week: 'asc' }, { start_hour: 'asc' }],
    });
  }

  findShiftById(id: number) {
    return this.prismaService.workShiftCapacity.findUnique({
      where: { id },
    });
  }

  findOverlappingShifts(
    day_of_week: number,
    start_hour: number,
    end_hour: number,
    excludeId?: number,
  ) {
    return this.prismaService.workShiftCapacity.findFirst({
      where: {
        day_of_week,
        ...(excludeId ? { id: { not: excludeId } } : {}),
        AND: [{ start_hour: { lt: end_hour } }, { end_hour: { gt: start_hour } }],
      },
    });
  }

  createShift(data: CreateWorkShiftDto) {
    return this.prismaService.workShiftCapacity.create({
      data: {
        day_of_week: data.day_of_week,
        start_hour: data.start_hour,
        end_hour: data.end_hour,
        max_vehicles: data.max_vehicles,
      },
    });
  }

  updateShift(id: number, data: UpdateWorkShiftDto) {
    return this.prismaService.workShiftCapacity.update({
      where: { id },
      data: {
        ...(data.day_of_week !== undefined
          ? { day_of_week: data.day_of_week }
          : {}),
        ...(data.start_hour !== undefined
          ? { start_hour: data.start_hour }
          : {}),
        ...(data.end_hour !== undefined ? { end_hour: data.end_hour } : {}),
        ...(data.max_vehicles !== undefined
          ? { max_vehicles: data.max_vehicles }
          : {}),
      },
    });
  }

  deleteShift(id: number) {
    return this.prismaService.workShiftCapacity.delete({
      where: { id },
    });
  }
}
