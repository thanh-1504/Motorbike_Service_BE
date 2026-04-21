import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';

@Injectable()
export class ReviewRepo {
  constructor(private readonly prismaService: PrismaService) {}

  findAll(page: number, limit: number) {
    const skip = (page - 1) * limit;
    return Promise.all([
      this.prismaService.review.findMany({
        where: { deleted_at: null },
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          customer: { select: { customer_name: true } },
          repair_order: { select: { total_amount: true } },
        },
      }),
      this.prismaService.review.count({ where: { deleted_at: null } }),
    ]);
  }

  findById(id: number) {
    return this.prismaService.review.findUnique({
      where: { id, deleted_at: null },
    });
  }

  updateVisibility(id: number, is_visible: boolean) {
    return this.prismaService.review.update({
      where: { id },
      data: { is_visible },
    });
  }

  updateReply(id: number, replyText: string) {
    return this.prismaService.review.update({
      where: { id },
      data: {
        admin_reply: replyText,
        replied_at: new Date(),
      },
    });
  }
}
