import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { GetReviewsQueryDto } from './dto/get-reviews-query.dto';
import { ReplyReviewDto } from './dto/reply-review.dto';
import { ReviewService } from './review.service';

@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Get()
  findAll(@Query() query: GetReviewsQueryDto) {
    return this.reviewService.findAll(query);
  }

  @Patch(':id/visibility')
  toggleVisibility(@Param('id', ParseIntPipe) id: number) {
    return this.reviewService.toggleVisibility(id);
  }

  @Patch(':id/reply')
  replyReview(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReplyReviewDto,
  ) {
    return this.reviewService.replyReview(id, dto);
  }
}
