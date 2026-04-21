import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ComboRepo } from './combo.repo';
import { CreateComboDto } from './dto/create-combo.dto';
import { GetCombosQueryDto } from './dto/get-combos-query.dto';
import { UpdateComboDto } from './dto/update-combo.dto';

@Injectable()
export class ComboService {
  constructor(private readonly comboRepo: ComboRepo) {}

  private async findExistingCombo(id: number) {
    const combo = await this.comboRepo.findById(id);
    if (!combo) {
      throw new NotFoundException(`Combo with id ${id} was not found`);
    }
    return combo;
  }

  private async validateServiceIds(serviceIds: number[]) {
    const services = await this.comboRepo.findServicesByIds(serviceIds);
    if (services.length !== serviceIds.length) {
      const foundIds = services.map((s) => s.id);
      const missing = serviceIds.filter((id) => !foundIds.includes(id));
      throw new UnprocessableEntityException(
        `Services not found or inactive: [${missing.join(', ')}]`,
      );
    }
  }

  async findAll(query: GetCombosQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const [combos, total] = await this.comboRepo.findAllActive(query);

    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit) || 1,
      data: combos,
    };
  }

  async findOne(id: number) {
    const combo = await this.findExistingCombo(id);
    return { data: combo };
  }

  async findOnePublic(id: number) {
    const combo = await this.comboRepo.findById(id);
    if (!combo || !combo.is_active || combo.deleted_at) {
      throw new NotFoundException(`Combo with id ${id} was not found`);
    }
    return { data: combo };
  }

  async create(createComboDto: CreateComboDto) {
    await this.validateServiceIds(createComboDto.serviceIds);
    const combo = await this.comboRepo.createWithServices(createComboDto);
    return { data: combo };
  }

  async update(id: number, updateComboDto: UpdateComboDto) {
    await this.findExistingCombo(id);

    const { serviceIds, ...comboFields } = updateComboDto;

    const hasBaseFields = Object.values(comboFields).some((v) => v !== undefined);
    const hasServiceIds = serviceIds !== undefined && serviceIds.length > 0;

    if (!hasBaseFields && !hasServiceIds) {
      throw new UnprocessableEntityException(
        'At least one field must be provided for update',
      );
    }

    if (hasServiceIds) {
      await this.validateServiceIds(serviceIds!);
    }

    const updated = await this.comboRepo.updateWithServices(id, updateComboDto);
    return { data: updated };
  }

  async remove(id: number) {
    await this.findExistingCombo(id);
    const combo = await this.comboRepo.softDelete(id);
    return {
      message: 'Combo was soft deleted successfully',
      data: combo,
    };
  }
}
