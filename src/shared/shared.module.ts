import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaService } from './lib/prisma.service';
import { ShareUserRepo } from './repositories/shared-user.repo';
import { HashingService } from './services/hashing.service';
import { TokenService } from './services/token.service';
@Global()
@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [],
  providers: [ShareUserRepo, HashingService, PrismaService, TokenService],
  exports: [ShareUserRepo, HashingService, TokenService],
})
export class SharedModule {
  constructor() {}
}
