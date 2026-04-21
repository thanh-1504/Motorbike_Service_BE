import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { User } from 'src/shared/decorators/user.decorator';
import { CreateReviewDto } from './dto/create-review.dto';
import { GetRepairOrdersQueryDto } from './dto/get-repair-orders-query.dto';
import { RepairOrderService } from './repair-order.service';

@Controller('repair-order')
export class RepairOrderController {
  constructor(private readonly repairOrderService: RepairOrderService) {}

  @Get()
  findAll(
    @User() user: { id: number; user_type: string },
    @Query() query: GetRepairOrdersQueryDto,
  ) {
    return this.repairOrderService.findAll(user, query);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @User() user: { id: number; user_type: string },
  ) {
    return this.repairOrderService.findOne(id, user);
  }

  @Post(':id/review')
  createReview(
    @Param('id', ParseIntPipe) id: number,
    @User() user: { id: number; user_type: string },
    @Body() createReviewDto: CreateReviewDto,
  ) {
    return this.repairOrderService.createReview(id, user, createReviewDto);
  }
}
