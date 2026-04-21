import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { SystemConfigController } from './system-config.controller';
import { SystemConfigRepo } from './system-config.repo';
import { SystemConfigService } from './system-config.service';

@Module({
  controllers: [SystemConfigController],
  providers: [SystemConfigService, SystemConfigRepo, PrismaService],
})
export class SystemConfigModule {}
