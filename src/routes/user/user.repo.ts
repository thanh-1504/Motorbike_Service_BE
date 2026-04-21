import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { GetUsersQueryDto } from './dto/get-users-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Prisma } from 'generated/prisma/client';

@Injectable()
export class UserRepo {
  constructor(private readonly prismaService: PrismaService) {}

  findAll(query: GetUsersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
      deleted_at: null,
      ...(query.role_id ? { role_id: query.role_id } : {}),
      ...(query.is_active !== undefined ? { is_active: query.is_active } : {}),
      ...(query.search
        ? {
            OR: [
              { fullname: { contains: query.search, mode: 'insensitive' } },
              { phone: { contains: query.search } },
            ],
          }
        : {}),
    };

    return Promise.all([
      this.prismaService.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: { role: true },
      }),
      this.prismaService.user.count({ where }),
    ]);
  }

  findById(id: number) {
    return this.prismaService.user.findUnique({
      where: { id },
      include: { role: true },
    });
  }

  findByPhone(phone: string, excludeId?: number) {
    return this.prismaService.user.findFirst({
      where: {
        phone,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  findByEmail(email: string, excludeId?: number) {
    return this.prismaService.user.findFirst({
      where: {
        email,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  update(id: number, data: UpdateUserDto) {
    return this.prismaService.user.update({
      where: { id },
      data: {
        ...(data.fullname !== undefined ? { fullname: data.fullname } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(data.specialization !== undefined
          ? { specialization: data.specialization }
          : {}),
        ...(data.role_id !== undefined ? { role_id: data.role_id } : {}),
        ...(data.is_active !== undefined ? { is_active: data.is_active } : {}),
      },
      include: { role: true },
    });
  }

  toggleLock(id: number, is_active: boolean) {
    return this.prismaService.user.update({
      where: { id },
      data: { is_active },
      include: { role: true },
    });
  }
}
