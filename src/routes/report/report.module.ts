import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { ReportController } from './report.controller';
import { ReportRepo } from './report.repo';
import { ReportService } from './report.service';

@Module({
  controllers: [ReportController],
  providers: [ReportService, ReportRepo, PrismaService],
})
export class ReportModule {}
