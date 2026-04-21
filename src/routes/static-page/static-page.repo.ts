import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { CreateStaticPageDto } from './dto/create-static-page.dto';
import { UpdateStaticPageDto } from './dto/update-static-page.dto';

@Injectable()
export class StaticPageRepo {
  constructor(private readonly prismaService: PrismaService) {}

  findAll() {
    return this.prismaService.staticPage.findMany({
      where: { deleted_at: null },
      select: { id: true, slug: true, title: true, updated_at: true },
      orderBy: { slug: 'asc' },
    });
  }

  findBySlug(slug: string) {
    return this.prismaService.staticPage.findFirst({
      where: { slug, deleted_at: null },
    });
  }

  findById(id: number) {
    return this.prismaService.staticPage.findUnique({ where: { id } });
  }

  isSlugTaken(slug: string, excludeId?: number) {
    return this.prismaService.staticPage.findFirst({
      where: {
        slug,
        deleted_at: null,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
  }

  create(data: CreateStaticPageDto) {
    return this.prismaService.staticPage.create({ data });
  }

  update(id: number, data: UpdateStaticPageDto) {
    return this.prismaService.staticPage.update({
      where: { id },
      data: {
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.content !== undefined ? { content: data.content } : {}),
      },
    });
  }

  softDelete(id: number) {
    return this.prismaService.staticPage.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}
