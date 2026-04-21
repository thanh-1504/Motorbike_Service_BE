import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { MaintenanceController } from './maintenance.controller';
import { MaintenanceRepo } from './maintenance.repo';
import { MaintenanceService } from './maintenance.service';

@Module({
  controllers: [MaintenanceController],
  providers: [MaintenanceService, MaintenanceRepo, PrismaService],
})
export class MaintenanceModule {}
