import { Injectable, NotFoundException } from '@nestjs/common';
import { GetReviewsQueryDto } from './dto/get-reviews-query.dto';
import { ReplyReviewDto } from './dto/reply-review.dto';
import { ReviewRepo } from './review.repo';

@Injectable()
export class ReviewService {
  constructor(private readonly reviewRepo: ReviewRepo) {}

  async findAll(query: GetReviewsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const [reviews, total] = await this.reviewRepo.findAll(page, limit);

    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit) || 1,
      data: reviews,
    };
  }

  async toggleVisibility(id: number) {
    const review = await this.reviewRepo.findById(id);
    if (!review) {
      throw new NotFoundException(`Review with id ${id} not found`);
    }

    const updated = await this.reviewRepo.updateVisibility(
      id,
      !review.is_visible,
    );
    return { data: updated };
  }

  async replyReview(id: number, dto: ReplyReviewDto) {
    const review = await this.reviewRepo.findById(id);
    if (!review) {
      throw new NotFoundException(`Review with id ${id} not found`);
    }

    const updated = await this.reviewRepo.updateReply(id, dto.replyText);
    return { data: updated };
  }
}
