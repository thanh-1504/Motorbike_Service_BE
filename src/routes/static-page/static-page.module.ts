import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { StaticPageController } from './static-page.controller';
import { StaticPageRepo } from './static-page.repo';
import { StaticPageService } from './static-page.service';

@Module({
  controllers: [StaticPageController],
  providers: [StaticPageService, StaticPageRepo, PrismaService],
})
export class StaticPageModule {}
