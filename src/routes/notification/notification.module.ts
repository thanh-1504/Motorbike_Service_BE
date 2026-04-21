import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { NotificationController } from './notification.controller';
import { NotificationRepo } from './notification.repo';
import { NotificationService } from './notification.service';

@Module({
  controllers: [NotificationController],
  providers: [NotificationService, NotificationRepo, PrismaService],
  exports: [NotificationService],
})
export class NotificationModule {}
