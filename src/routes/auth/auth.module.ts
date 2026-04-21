import { Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { AuthOtpService } from './auth-otp.service';
import { AuthController } from './auth.controller';
import { AuthRepo } from './auth.repo';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { LocalStrategy } from './local.strategy';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthRepo,
    AuthOtpService,
    PrismaService,
    LocalStrategy,
    JwtStrategy,
  ],
  exports: [AuthService],
})
export class AuthModule {}
