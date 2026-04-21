import { Injectable } from '@nestjs/common';
import { BlogPostStatus } from 'generated/prisma/enums';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { CreateBlogPostDto } from './dto/create-blog-post.dto';
import { GetBlogPostsQueryDto } from './dto/get-blog-posts-query.dto';
import { UpdateBlogPostDto } from './dto/update-blog-post.dto';

const BLOG_POST_INCLUDE = {
  category: true,
} as const;

@Injectable()
export class BlogPostRepo {
  constructor(private readonly prismaService: PrismaService) {}

  findAllPublished(query: GetBlogPostsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where = {
      status: BlogPostStatus.PUBLISHED,
      deleted_at: null,
      ...(query.category_id ? { category_id: query.category_id } : {}),
      ...(query.search
        ? {
            title: {
              contains: query.search,
              mode: 'insensitive' as const,
            },
          }
        : {}),
    };

    return Promise.all([
      this.prismaService.blogPost.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: BLOG_POST_INCLUDE,
      }),
      this.prismaService.blogPost.count({ where }),
    ]);
  }

  findBySlug(slug: string) {
    return this.prismaService.blogPost.findUnique({
      where: { slug },
      include: BLOG_POST_INCLUDE,
    });
  }

  findById(id: number) {
    return this.prismaService.blogPost.findUnique({
      where: { id },
      include: BLOG_POST_INCLUDE,
    });
  }

  isSlugTaken(slug: string, excludeId?: number) {
    return this.prismaService.blogPost.findFirst({
      where: {
        slug,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
  }

  create(data: {
    title: string;
    slug: string;
    content: string;
    thumbnail?: string;
    category_id?: number;
    status: 'DRAFT' | 'PUBLISHED' | 'HIDDEN';
    created_by?: number;
    published_at?: Date;
  }) {
    return this.prismaService.blogPost.create({
      data: {
        title: data.title,
        slug: data.slug,
        content: data.content,
        thumbnail: data.thumbnail,
        category_id: data.category_id,
        status: data.status as BlogPostStatus,
        created_by: data.created_by,
        published_at: data.published_at,
      },
      include: BLOG_POST_INCLUDE,
    });
  }

  update(
    id: number,
    data: Partial<{
      title: string;
      slug: string;
      content: string;
      thumbnail: string;
      category_id: number;
      status: BlogPostStatus;
      published_at: Date | null;
    }>,
  ) {
    return this.prismaService.blogPost.update({
      where: { id },
      data,
      include: BLOG_POST_INCLUDE,
    });
  }

  softDelete(id: number) {
    return this.prismaService.blogPost.update({
      where: { id },
      data: { deleted_at: new Date() },
      include: BLOG_POST_INCLUDE,
    });
  }
}
