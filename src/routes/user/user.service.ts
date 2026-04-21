import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { CreateUserDto } from './dto/create-user.dto';
import { GetUsersQueryDto } from './dto/get-users-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRepo } from './user.repo';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepo: UserRepo,
    private readonly authService: AuthService,
  ) {}

  private normalizePhone(phone: string) {
    return phone.replace(/\D/g, '');
  }

  async findAll(query: GetUsersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const [users, total] = await this.userRepo.findAll(query);

    const formattedUsers = users.map((user) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...rest } = user;
      return rest;
    });

    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit) || 1,
      data: formattedUsers,
    };
  }

  async findOne(id: number) {
    const user = await this.userRepo.findById(id);
    if (!user || user.deleted_at) {
      throw new NotFoundException(`User with id ${id} was not found`);
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...rest } = user;
    return { data: rest };
  }

  async create(dto: CreateUserDto) {
    // We can reuse AuthService's registerStaff since it generates unique username and initial password
    // and correctly hashes it.
    const result = await this.authService.registerStaff({
      fullname: dto.fullname,
      phone: dto.phone,
      email: dto.email,
      specialization: dto.specialization,
      roleId: dto.role_id,
    });

    return result;
  }

  async update(id: number, dto: UpdateUserDto) {
    const user = await this.userRepo.findById(id);
    if (!user || user.deleted_at) {
      throw new NotFoundException(`User with id ${id} was not found`);
    }

    if (dto.phone) {
      const normalizedPhone = this.normalizePhone(dto.phone);
      dto.phone = normalizedPhone;
      const existingPhone = await this.userRepo.findByPhone(
        normalizedPhone,
        id,
      );
      if (existingPhone) {
        throw new UnprocessableEntityException(
          'Số điện thoại đã được dùng cho tài khoản nhân viên khác',
        );
      }
    }

    if (dto.email) {
      const existingEmail = await this.userRepo.findByEmail(dto.email, id);
      if (existingEmail) {
        throw new UnprocessableEntityException('Email đã tồn tại');
      }
    }

    const updatedUser = await this.userRepo.update(id, dto);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...rest } = updatedUser;
    return { data: rest };
  }

  async toggleLock(id: number) {
    const user = await this.userRepo.findById(id);
    if (!user || user.deleted_at) {
      throw new NotFoundException(`User with id ${id} was not found`);
    }

    const newStatus = !user.is_active;
    const updatedUser = await this.userRepo.toggleLock(id, newStatus);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...rest } = updatedUser;

    return {
      message: newStatus
        ? 'User unlocked successfully'
        : 'User locked successfully',
      data: rest,
    };
  }
}
