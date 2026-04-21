import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { CreateVoucherDto } from './dto/create-voucher.dto';
import { GetVouchersQueryDto } from './dto/get-vouchers-query.dto';
import { UpdateVoucherDto } from './dto/update-voucher.dto';
import { VoucherRepo } from './voucher.repo';

@Injectable()
export class VoucherService {
  constructor(private readonly voucherRepo: VoucherRepo) {}

  private async findExistingVoucher(id: number) {
    const voucher = await this.voucherRepo.findById(id);
    if (!voucher) {
      throw new NotFoundException(`Voucher with id ${id} was not found`);
    }
    return voucher;
  }

  private async assertCodeUnique(code: string, excludeId?: number) {
    const existing = await this.voucherRepo.findByCode(code);
    if (existing && existing.id !== excludeId) {
      throw new UnprocessableEntityException(
        `Voucher code "${code}" already exists`,
      );
    }
  }

  async findAll(query: GetVouchersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const [vouchers, total] = await this.voucherRepo.findAllActive(query);

    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit) || 1,
      data: vouchers,
    };
  }

  async findOne(id: number) {
    const voucher = await this.findExistingVoucher(id);
    return { data: voucher };
  }

  async create(createVoucherDto: CreateVoucherDto) {
    await this.assertCodeUnique(createVoucherDto.code);
    const voucher = await this.voucherRepo.create(createVoucherDto);
    return { data: voucher };
  }

  async update(id: number, updateVoucherDto: UpdateVoucherDto) {
    const existing = await this.findExistingVoucher(id);

    if (updateVoucherDto.code !== undefined) {
      await this.assertCodeUnique(updateVoucherDto.code, existing.id);
    }

    // Cross-field date validation when only one date is provided
    const startDate = updateVoucherDto.start_date ?? existing.start_date;
    const endDate = updateVoucherDto.end_date ?? existing.end_date;
    if (endDate <= startDate) {
      throw new UnprocessableEntityException(
        'end_date must be after start_date',
      );
    }

    const voucher = await this.voucherRepo.update(id, updateVoucherDto);
    return { data: voucher };
  }

  async remove(id: number) {
    await this.findExistingVoucher(id);
    const voucher = await this.voucherRepo.softDelete(id);
    return {
      message: 'Voucher was disabled and soft deleted successfully',
      data: voucher,
    };
  }
}
