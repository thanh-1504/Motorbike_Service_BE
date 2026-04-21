import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { BannerController } from './banner.controller';
import { BannerRepo } from './banner.repo';
import { BannerService } from './banner.service';

@Module({
  controllers: [BannerController],
  providers: [BannerService, BannerRepo, PrismaService],
})
export class BannerModule {}
