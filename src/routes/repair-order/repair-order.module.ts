import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { RepairOrderController } from './repair-order.controller';
import { RepairOrderRepo } from './repair-order.repo';
import { RepairOrderService } from './repair-order.service';

@Module({
  controllers: [RepairOrderController],
  providers: [RepairOrderService, RepairOrderRepo, PrismaService],
})
export class RepairOrderModule {}
