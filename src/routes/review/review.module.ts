import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { ReviewController } from './review.controller';
import { ReviewRepo } from './review.repo';
import { ReviewService } from './review.service';

@Module({
  controllers: [ReviewController],
  providers: [ReviewService, ReviewRepo, PrismaService],
})
export class ReviewModule {}
