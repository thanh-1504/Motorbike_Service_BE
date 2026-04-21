import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { BlogPostController } from './blog-post.controller';
import { BlogPostRepo } from './blog-post.repo';
import { BlogPostService } from './blog-post.service';

@Module({
  controllers: [BlogPostController],
  providers: [BlogPostService, BlogPostRepo, PrismaService],
})
export class BlogPostModule {}
