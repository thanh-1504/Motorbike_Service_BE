import { Injectable } from '@nestjs/common';
import { NotificationChannel, NotificationType } from 'generated/prisma/enums';
import { CreateTemplateDto } from './dto/create-template.dto';
import { GetNotificationsQueryDto } from './dto/get-notifications-query.dto';
import { NotificationRepo } from './notification.repo';

@Injectable()
export class NotificationService {
  constructor(private readonly notificationRepo: NotificationRepo) {}

  async createTemplate(dto: CreateTemplateDto) {
    const template = await this.notificationRepo.saveTemplate(
      dto.type,
      dto.content,
    );
    return { data: template };
  }

  async sendNotification(
    customerId: number | undefined,
    type: NotificationType,
    recipient: string,
    channel: NotificationChannel,
    dataObj: Record<string, string>,
  ) {
    const templateRow = await this.notificationRepo.getTemplate(type);
    let content =
      templateRow?.config_value || `Bạn có một thông báo mới: ${type}`;

    for (const [key, value] of Object.entries(dataObj)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      content = content.replace(regex, value);
    }

    const noti = await this.notificationRepo.createNotification({
      customer_id: customerId,
      channel,
      type,
      recipient,
      content,
    });

    return { data: noti };
  }

  async getHistory(query: GetNotificationsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const [history, total] = await this.notificationRepo.findAllHistory(
      page,
      limit,
      query.customer_id,
    );

    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit) || 1,
      data: history,
    };
  }
}
