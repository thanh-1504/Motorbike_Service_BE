import { Injectable } from '@nestjs/common';
import {
  NotificationChannel,
  NotificationStatus,
  NotificationType,
} from 'generated/prisma/enums';
import { PrismaService } from 'src/shared/lib/prisma.service';

@Injectable()
export class NotificationRepo {
  constructor(private readonly prismaService: PrismaService) {}

  async getTemplate(type: NotificationType) {
    const key = `NOTI_TEMPLATE_${type}`;
    return this.prismaService.systemConfig.findUnique({
      where: { config_key: key },
    });
  }

  async saveTemplate(type: NotificationType, content: string) {
    const key = `NOTI_TEMPLATE_${type}`;
    return this.prismaService.systemConfig.upsert({
      where: { config_key: key },
      update: { config_value: content, deleted_at: null },
      create: {
        config_key: key,
        config_value: content,
        description: `Template for ${type}`,
      },
    });
  }

  async createNotification(data: {
    customer_id?: number;
    channel: NotificationChannel;
    type: NotificationType;
    recipient: string;
    content: string;
  }) {
    return this.prismaService.notification.create({
      data: {
        ...data,
        status: NotificationStatus.PENDING,
      },
    });
  }

  async findAllHistory(page: number, limit: number, customerId?: number) {
    const skip = (page - 1) * limit;
    const where = customerId ? { customer_id: customerId } : {};
    return Promise.all([
      this.prismaService.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      this.prismaService.notification.count({ where }),
    ]);
  }
}
