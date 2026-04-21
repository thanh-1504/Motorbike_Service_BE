import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CreateTemplateDto } from './dto/create-template.dto';
import { GetNotificationsQueryDto } from './dto/get-notifications-query.dto';
import { NotificationService } from './notification.service';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('templates')
  createTemplate(@Body() dto: CreateTemplateDto) {
    return this.notificationService.createTemplate(dto);
  }

  @Get('history')
  getHistory(@Query() query: GetNotificationsQueryDto) {
    return this.notificationService.getHistory(query);
  }
}
