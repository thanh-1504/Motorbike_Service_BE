import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { ComboController } from './combo.controller';
import { ComboRepo } from './combo.repo';
import { ComboService } from './combo.service';

@Module({
  controllers: [ComboController],
  providers: [ComboService, ComboRepo, PrismaService],
})
export class ComboModule {}
