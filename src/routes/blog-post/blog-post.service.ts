import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { BlogPostStatus } from 'generated/prisma/enums';
import slugify from 'slugify';
import { BlogPostRepo } from './blog-post.repo';
import { CreateBlogPostDto } from './dto/create-blog-post.dto';
import { GetBlogPostsQueryDto } from './dto/get-blog-posts-query.dto';
import { UpdateBlogPostDto } from './dto/update-blog-post.dto';

@Injectable()
export class BlogPostService {
  constructor(private readonly blogPostRepo: BlogPostRepo) {}

  private generateSlug(title: string) {
    return slugify(title, { lower: true, strict: true, locale: 'vi' }).slice(
      0,
      280,
    );
  }

  private async generateUniqueSlug(
    title: string,
    excludeId?: number,
  ): Promise<string> {
    const base = this.generateSlug(title);
    let slug = base;
    let counter = 1;

    while (await this.blogPostRepo.isSlugTaken(slug, excludeId)) {
      slug = `${base}-${counter}`;
      counter++;
    }

    return slug;
  }

  private async findExistingPost(id: number) {
    const post = await this.blogPostRepo.findById(id);
    if (!post || post.deleted_at) {
      throw new NotFoundException(`Blog post with id ${id} was not found`);
    }
    return post;
  }

  async findAll(query: GetBlogPostsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const [posts, total] = await this.blogPostRepo.findAllPublished(query);

    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit) || 1,
      data: posts,
    };
  }

  async findOne(slugOrId: string) {
    const numericId = Number(slugOrId);
    const post = isNaN(numericId)
      ? await this.blogPostRepo.findBySlug(slugOrId)
      : await this.blogPostRepo.findById(numericId);

    if (!post || post.deleted_at) {
      throw new NotFoundException(`Blog post "${slugOrId}" was not found`);
    }

    return { data: post };
  }

  async create(dto: CreateBlogPostDto, createdBy?: number) {
    const slug = await this.generateUniqueSlug(dto.title);

    const publishedAt =
      dto.status === 'PUBLISHED' ? new Date() : undefined;

    const post = await this.blogPostRepo.create({
      title: dto.title,
      slug,
      content: dto.content,
      thumbnail: dto.thumbnail,
      category_id: dto.category_id,
      status: dto.status ?? 'DRAFT',
      created_by: createdBy,
      published_at: publishedAt,
    });

    return { data: post };
  }

  async update(id: number, dto: UpdateBlogPostDto) {
    const existing = await this.findExistingPost(id);

    const updateData: Parameters<BlogPostRepo['update']>[1] = {};

    if (dto.title !== undefined) {
      // Regenerate slug when title changes
      updateData.title = dto.title;
      updateData.slug = await this.generateUniqueSlug(dto.title, existing.id);
    }
    if (dto.content !== undefined) updateData.content = dto.content;
    if (dto.thumbnail !== undefined) updateData.thumbnail = dto.thumbnail;
    if (dto.category_id !== undefined) updateData.category_id = dto.category_id;

    if (dto.status !== undefined) {
      updateData.status = dto.status as BlogPostStatus;
      // Set published_at when transitioning to PUBLISHED for the first time
      if (dto.status === 'PUBLISHED' && !existing.published_at) {
        updateData.published_at = new Date();
      }
      // Clear published_at when hiding/drafting
      if (dto.status !== 'PUBLISHED') {
        updateData.published_at = null;
      }
    }

    if (Object.keys(updateData).length === 0) {
      throw new UnprocessableEntityException(
        'At least one field must be provided for update',
      );
    }

    const post = await this.blogPostRepo.update(id, updateData);
    return { data: post };
  }

  async remove(id: number) {
    await this.findExistingPost(id);
    const post = await this.blogPostRepo.softDelete(id);
    return {
      message: 'Blog post was soft deleted successfully',
      data: post,
    };
  }
}
