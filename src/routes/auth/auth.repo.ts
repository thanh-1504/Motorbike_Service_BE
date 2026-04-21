import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';

@Injectable()
export class AuthRepo {
  constructor(private readonly prismaService: PrismaService) {}

  findRoleById(id: number) {
    return this.prismaService.role.findUnique({ where: { id } });
  }

  findRoleByName(roleName: string) {
    return this.prismaService.role.findUnique({
      where: { role_name: roleName.toUpperCase() },
    });
  }

  findUserByPhone(phone: string) {
    return this.prismaService.user.findUnique({ where: { phone } });
  }

  findUserByEmail(email: string) {
    return this.prismaService.user.findUnique({ where: { email } });
  }

  findUserByUsername(username: string) {
    return this.prismaService.user.findUnique({ where: { username } });
  }

  findStaffByUsernameOrEmail(payload: {
    username: string | undefined;
    email: string | undefined;
  }) {
    return this.prismaService.user.findFirst({
      where: { OR: [{ username: payload.username }, { email: payload.email }] },
      include: {
        role: true,
      },
    });
  }

  createStaffAccount(data: {
    username: string;
    password: string;
    fullname: string;
    phone: string;
    email: string;
    specialization: string;
    role_id: number;
  }) {
    return this.prismaService.user.create({
      data,
      include: {
        role: true,
      },
    });
  }

  updateLastLogin(id: number) {
    return this.prismaService.user.update({
      where: { id },
      data: { last_login: new Date() },
    });
  }

  findCustomerByPhone(phone: string) {
    return this.prismaService.customer.findUnique({ where: { phone } });
  }

  createCustomerProfile(data: {
    phone: string;
    customer_name: string;
    address?: string;
  }) {
    return this.prismaService.customer.create({
      data: {
        phone: data.phone,
        customer_name: data.customer_name,
        address: data.address,
      },
    });
  }
}
