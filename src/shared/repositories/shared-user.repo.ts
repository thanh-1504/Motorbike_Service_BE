import { Injectable } from '@nestjs/common';
import { User } from 'src/routes/auth/model/auth.model';
import { PrismaService } from '../lib/prisma.service';

@Injectable()
export class ShareUserRepo {
  constructor(private readonly prismaService: PrismaService) {}

  findUserForLogin(identifier: string): Promise<User | null> {
    return this.prismaService.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { username: identifier },
          { phone: identifier },
        ],
      },
    });
  }
}
