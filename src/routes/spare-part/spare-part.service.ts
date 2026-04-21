import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AddStockDto } from './dto/add-stock.dto';
import { CreateSparePartDto } from './dto/create-spare-part.dto';
import { GetSparePartsQueryDto } from './dto/get-spare-parts-query.dto';
import { UpdateSparePartDto } from './dto/update-spare-part.dto';
import { SparePartRepo } from './spare-part.repo';

@Injectable()
export class SparePartService {
  constructor(private readonly sparePartRepo: SparePartRepo) {}

  private async findExistingSparePart(id: number) {
    const sparePart = await this.sparePartRepo.findById(id);
    if (!sparePart) {
      throw new NotFoundException(`SparePart with id ${id} was not found`);
    }
    return sparePart;
  }

  async findAll(query: GetSparePartsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const [spareParts, total] = await this.sparePartRepo.findAllActive(query);

    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit) || 1,
      data: spareParts,
    };
  }

  async findOne(id: number) {
    const sparePart = await this.findExistingSparePart(id);
    return { data: sparePart };
  }

  async create(createSparePartDto: CreateSparePartDto) {
    const existing = await this.sparePartRepo.findByPartNumber(
      createSparePartDto.part_number,
    );
    if (existing) {
      throw new UnprocessableEntityException(
        `Part number "${createSparePartDto.part_number}" already exists`,
      );
    }

    const sparePart = await this.sparePartRepo.create(createSparePartDto);
    return { data: sparePart };
  }

  async addStock(id: number, dto: AddStockDto, createdBy: number) {
    await this.findExistingSparePart(id);

    const result = await this.sparePartRepo.addStock({
      sparePartId: id,
      quantity: dto.quantity,
      costPrice: dto.cost_price,
      supplierNote: dto.supplier_note,
      createdBy,
    });

    return {
      message: `Added ${dto.quantity} units to stock`,
      data: result,
    };
  }

  async update(id: number, updateSparePartDto: UpdateSparePartDto) {
    await this.findExistingSparePart(id);

    if (updateSparePartDto.part_number !== undefined) {
      const existing = await this.sparePartRepo.findByPartNumber(
        updateSparePartDto.part_number,
      );
      if (existing && existing.id !== id) {
        throw new UnprocessableEntityException(
          `Part number "${updateSparePartDto.part_number}" already exists`,
        );
      }
    }

    const sparePart = await this.sparePartRepo.update(id, updateSparePartDto);
    return { data: sparePart };
  }

  async remove(id: number) {
    await this.findExistingSparePart(id);
    const sparePart = await this.sparePartRepo.softDelete(id);
    return {
      message: 'SparePart was soft deleted successfully',
      data: sparePart,
    };
  }
}
