import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { GetBannersQueryDto } from './dto/get-banners-query.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

@Injectable()
export class BannerRepo {
  constructor(private readonly prismaService: PrismaService) {}

  /** Public: active + not expired banners, sorted by sort_order */
  findAllActive() {
    const now = new Date();
    return this.prismaService.banner.findMany({
      where: {
        is_active: true,
        deleted_at: null,
        OR: [{ start_date: null }, { start_date: { lte: now } }],
        AND: [{ OR: [{ end_date: null }, { end_date: { gte: now } }] }],
      },
      orderBy: [{ sort_order: 'asc' }, { created_at: 'desc' }],
    });
  }

  /** Admin: all non-deleted banners with optional is_active filter */
  findAll(query: GetBannersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where = {
      deleted_at: null,
      ...(query.is_active !== undefined
        ? { is_active: query.is_active }
        : {}),
    };

    return Promise.all([
      this.prismaService.banner.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ sort_order: 'asc' }, { created_at: 'desc' }],
      }),
      this.prismaService.banner.count({ where }),
    ]);
  }

  findById(id: number) {
    return this.prismaService.banner.findUnique({ where: { id } });
  }

  create(data: CreateBannerDto) {
    return this.prismaService.banner.create({
      data: {
        title: data.title,
        image_url: data.image_url,
        link_url: data.link_url,
        sort_order: data.sort_order ?? 0,
        is_active: data.is_active ?? true,
        start_date: data.start_date,
        end_date: data.end_date,
      },
    });
  }

  update(id: number, data: UpdateBannerDto) {
    return this.prismaService.banner.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.image_url !== undefined ? { image_url: data.image_url } : {}),
        ...(data.link_url !== undefined ? { link_url: data.link_url } : {}),
        ...(data.sort_order !== undefined
          ? { sort_order: data.sort_order }
          : {}),
        ...(data.is_active !== undefined ? { is_active: data.is_active } : {}),
        ...(data.start_date !== undefined
          ? { start_date: data.start_date }
          : {}),
        ...(data.end_date !== undefined ? { end_date: data.end_date } : {}),
      },
    });
  }

  softDelete(id: number) {
    return this.prismaService.banner.update({
      where: { id },
      data: { deleted_at: new Date(), is_active: false },
    });
  }
}
