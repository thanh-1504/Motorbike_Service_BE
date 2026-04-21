import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { VoucherController } from './voucher.controller';
import { VoucherRepo } from './voucher.repo';
import { VoucherService } from './voucher.service';

@Module({
  controllers: [VoucherController],
  providers: [VoucherService, VoucherRepo, PrismaService],
})
export class VoucherModule {}
