import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { CreateStaticPageDto } from './dto/create-static-page.dto';
import { UpdateStaticPageDto } from './dto/update-static-page.dto';
import { StaticPageRepo } from './static-page.repo';

@Injectable()
export class StaticPageService {
  constructor(private readonly staticPageRepo: StaticPageRepo) {}

  private async findExistingPage(id: number) {
    const page = await this.staticPageRepo.findById(id);
    if (!page || page.deleted_at) {
      throw new NotFoundException(`Static page with id ${id} was not found`);
    }
    return page;
  }

  private async assertSlugUnique(slug: string, excludeId?: number) {
    const taken = await this.staticPageRepo.isSlugTaken(slug, excludeId);
    if (taken) {
      throw new UnprocessableEntityException(
        `Slug "${slug}" is already in use`,
      );
    }
  }

  /** Admin: list all pages (summary — no content) */
  async findAll() {
    const pages = await this.staticPageRepo.findAll();
    return { data: pages };
  }

  /** Public: get a page by slug */
  async findBySlug(slug: string) {
    const page = await this.staticPageRepo.findBySlug(slug);
    if (!page) {
      throw new NotFoundException(`Page "${slug}" was not found`);
    }
    return { data: page };
  }

  /** Admin: get a page by id (full content) */
  async findOne(id: number) {
    const page = await this.findExistingPage(id);
    return { data: page };
  }

  async create(dto: CreateStaticPageDto) {
    await this.assertSlugUnique(dto.slug);
    const page = await this.staticPageRepo.create(dto);
    return { data: page };
  }

  async update(id: number, dto: UpdateStaticPageDto) {
    const existing = await this.findExistingPage(id);
    if (dto.slug !== undefined) {
      await this.assertSlugUnique(dto.slug, existing.id);
    }
    const page = await this.staticPageRepo.update(id, dto);
    return { data: page };
  }

  async remove(id: number) {
    await this.findExistingPage(id);
    const page = await this.staticPageRepo.softDelete(id);
    return {
      message: 'Static page was deleted successfully',
      data: page,
    };
  }
}
