import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateWorkShiftDto } from './dto/create-work-shift.dto';
import { UpdateWorkShiftDto } from './dto/update-work-shift.dto';
import { UpsertSystemConfigDto } from './dto/upsert-system-config.dto';
import { SystemConfigRepo } from './system-config.repo';

@Injectable()
export class SystemConfigService {
  constructor(private readonly configRepo: SystemConfigRepo) {}

  // --- SystemConfig ---
  async findAllConfigs() {
    const configs = await this.configRepo.findAllConfigs();
    return { data: configs };
  }

  async findConfigByKey(key: string) {
    const config = await this.configRepo.findConfigByKey(key);
    if (!config) {
      throw new NotFoundException(`Config with key '${key}' was not found`);
    }
    return { data: config };
  }

  async upsertConfig(key: string, dto: UpsertSystemConfigDto) {
    const config = await this.configRepo.upsertConfig(key, dto);
    return { data: config };
  }

  // --- WorkShiftCapacity ---
  async findAllShifts() {
    const shifts = await this.configRepo.findAllShifts();
    return { data: shifts };
  }

  async createShift(dto: CreateWorkShiftDto) {
    const overlap = await this.configRepo.findOverlappingShifts(
      dto.day_of_week,
      dto.start_hour,
      dto.end_hour,
    );
    if (overlap) {
      throw new ConflictException(
        'Thời gian ca làm việc bị trùng lặp với ca đã có trong ngày',
      );
    }
    const shift = await this.configRepo.createShift(dto);
    return { data: shift };
  }

  async updateShift(id: number, dto: UpdateWorkShiftDto) {
    const existing = await this.configRepo.findShiftById(id);
    if (!existing) {
      throw new NotFoundException(`Work shift with id ${id} was not found`);
    }

    const day = dto.day_of_week ?? existing.day_of_week;
    const start = dto.start_hour ?? existing.start_hour;
    const end = dto.end_hour ?? existing.end_hour;

    if (end <= start) {
      throw new ConflictException('Giờ kết thúc phải lớn hơn giờ bắt đầu');
    }

    if (
      dto.day_of_week !== undefined ||
      dto.start_hour !== undefined ||
      dto.end_hour !== undefined
    ) {
      const overlap = await this.configRepo.findOverlappingShifts(
        day,
        start,
        end,
        id,
      );
      if (overlap) {
        throw new ConflictException(
          'Thời gian ca làm việc bị trùng lặp với ca đã có trong ngày',
        );
      }
    }

    const updated = await this.configRepo.updateShift(id, dto);
    return { data: updated };
  }

  async deleteShift(id: number) {
    const existing = await this.configRepo.findShiftById(id);
    if (!existing) {
      throw new NotFoundException(`Work shift with id ${id} was not found`);
    }
    await this.configRepo.deleteShift(id);
    return { message: 'Ca làm việc đã được xóa thành công' };
  }
}
