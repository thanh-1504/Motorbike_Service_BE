import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { SparePartController } from './spare-part.controller';
import { SparePartRepo } from './spare-part.repo';
import { SparePartService } from './spare-part.service';

@Module({
  controllers: [SparePartController],
  providers: [SparePartService, SparePartRepo, PrismaService],
})
export class SparePartModule {}
