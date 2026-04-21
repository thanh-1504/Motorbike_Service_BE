import { Injectable, NotFoundException } from '@nestjs/common';
import { BannerRepo } from './banner.repo';
import { CreateBannerDto } from './dto/create-banner.dto';
import { GetBannersQueryDto } from './dto/get-banners-query.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

@Injectable()
export class BannerService {
  constructor(private readonly bannerRepo: BannerRepo) {}

  private async findExistingBanner(id: number) {
    const banner = await this.bannerRepo.findById(id);
    if (!banner || banner.deleted_at) {
      throw new NotFoundException(`Banner with id ${id} was not found`);
    }
    return banner;
  }

  /** Public: active + within date window, sorted by sort_order */
  async findAllPublic() {
    const banners = await this.bannerRepo.findAllActive();
    return { data: banners };
  }

  /** Admin: all non-deleted banners */
  async findAll(query: GetBannersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const [banners, total] = await this.bannerRepo.findAll(query);
    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit) || 1,
      data: banners,
    };
  }

  async findOne(id: number) {
    const banner = await this.findExistingBanner(id);
    return { data: banner };
  }

  async create(dto: CreateBannerDto) {
    const banner = await this.bannerRepo.create(dto);
    return { data: banner };
  }

  async update(id: number, dto: UpdateBannerDto) {
    const existing = await this.findExistingBanner(id);

    // Merge dates for cross-field validation
    const startDate = dto.start_date ?? existing.start_date ?? undefined;
    const endDate = dto.end_date ?? existing.end_date ?? undefined;
    if (startDate && endDate && endDate <= startDate) {
      throw new Error('end_date must be after start_date');
    }

    const banner = await this.bannerRepo.update(id, dto);
    return { data: banner };
  }

  async remove(id: number) {
    await this.findExistingBanner(id);
    const banner = await this.bannerRepo.softDelete(id);
    return {
      message: 'Banner was deleted successfully',
      data: banner,
    };
  }
}
