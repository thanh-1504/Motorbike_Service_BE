import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import slugify from 'slugify';
import { HashingService } from 'src/shared/services/hashing.service';
import { TokenService } from 'src/shared/services/token.service';
import { AuthOtpService } from './auth-otp.service';
import { AuthRepo } from './auth.repo';
import { CustomerLoginBodyDto } from './dto/customer-login.dto';
import { RegisterStaffBodyDto } from './dto/register-staff.dto';
import { RequestCustomerOtpBodyDto } from './dto/request-customer-otp.dto';
import { StaffLoginBodyDto } from './dto/staff-login.dto';
import { UpsertCustomerBodyDto } from './dto/upsert-customer.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepo: AuthRepo,
    private readonly authOtpService: AuthOtpService,
    private readonly hashingService: HashingService,
    private readonly tokenService: TokenService,
  ) {}

  private normalizePhone(phone: string) {
    return phone.replace(/\D/g, '');
  }

  private slugifyText(input: string) {
    return slugify(input, { lower: true, strict: true, locale: 'vi' }).slice(
      0,
      30,
    );
  }

  private generateInitialPassword() {
    return `MBS@${randomBytes(4).toString('hex')}`;
  }

  private async generateUniqueUsername(fullname: string, phone: string) {
    const normalizedPhone = this.normalizePhone(phone);
    const baseName = this.slugifyText(fullname) || 'nhanvien';
    const suffix = normalizedPhone.slice(-4) || randomBytes(2).toString('hex');
    let username = `${baseName}.${suffix}`.slice(0, 50);
    let counter = 1;

    while (await this.authRepo.findUserByUsername(username)) {
      username = `${baseName}.${suffix}${counter}`.slice(0, 50);
      counter += 1;
    }

    return username;
  }

  private async resolveRole(roleId?: number, roleName?: string) {
    const normalizedRoleName = roleName?.trim().toUpperCase();
    const role = roleId
      ? await this.authRepo.findRoleById(roleId)
      : normalizedRoleName
        ? await this.authRepo.findRoleByName(normalizedRoleName)
        : null;

    if (!role) {
      throw new NotFoundException(
        'Khong tim thay role. Hay cung cap roleId hoac roleName hop le',
      );
    }

    return role;
  }

  private async generateStaffTokens(user: {
    id: number;
    username: string;
    email: string;
    role_id: number;
  }) {
    const [access_token, refresh_token] = await Promise.all([
      this.tokenService.signAccessToken({
        sub: user.id,
        user_type: 'STAFF',
        username: user.username,
        email: user.email,
        role_id: user.role_id,
      }),
      this.tokenService.signRefreshToken({
        sub: user.id,
        user_type: 'STAFF',
      }),
    ]);

    return { access_token, refresh_token };
  }

  private async generateCustomerTokens(customer: {
    id: number;
    phone: string;
  }) {
    const [access_token, refresh_token] = await Promise.all([
      this.tokenService.signAccessToken({
        sub: customer.id,
        user_type: 'CUSTOMER',
        phone: customer.phone,
      }),
      this.tokenService.signRefreshToken({
        sub: customer.id,
        user_type: 'CUSTOMER',
      }),
    ]);

    return { access_token, refresh_token };
  }

  async staffLogin(body: StaffLoginBodyDto) {
    const { username, email } = body;
    const user = await this.authRepo.findStaffByUsernameOrEmail({
      username,
      email,
    });

    if (!user) {
      throw new UnauthorizedException('Username hoặc password không đúng');
    }

    const correctPassword = await this.hashingService.compare(
      body.password,
      user.password,
    );
    if (!correctPassword) {
      throw new UnauthorizedException('Username hoặc password không đúng');
    }

    if (!user.is_active) {
      throw new UnprocessableEntityException(
        'Tài khoản đã bị khóa. Hãy liện hệ Admin',
      );
    }

    await this.authRepo.updateLastLogin(user.id);
    const tokens = await this.generateStaffTokens(user);

    return {
      ...tokens,
    };
  }

  async registerStaff(body: RegisterStaffBodyDto) {
    const normalizedPhone = this.normalizePhone(body.phone);
    if (normalizedPhone.length < 8 || normalizedPhone.length > 15) {
      throw new UnprocessableEntityException('Số điện thoại không hợp lệ');
    }

    const [existingPhone, role] = await Promise.all([
      this.authRepo.findUserByPhone(normalizedPhone),
      this.resolveRole(body.roleId, body.roleName),
    ]);

    if (existingPhone) {
      throw new UnprocessableEntityException(
        'Số điện thoại đã được dùng cho tài khoản nhân viên khác',
      );
    }

    const username = await this.generateUniqueUsername(
      body.fullname,
      normalizedPhone,
    );
    const email = body.email?.trim().toLowerCase() || `${username}@gara.com`;

    const existingEmail = await this.authRepo.findUserByEmail(email);
    if (existingEmail) {
      throw new UnprocessableEntityException('Email đã tồn tại');
    }

    const initialPassword = this.generateInitialPassword();
    const hashedPassword = await this.hashingService.hash(initialPassword);

    const staff = await this.authRepo.createStaffAccount({
      username,
      password: hashedPassword,
      fullname: body.fullname.trim(),
      phone: normalizedPhone,
      email,
      specialization: body.specialization.trim(),
      role_id: role.id,
    });

    return {
      message: 'Tạo tài khoản thành công',
      data: {
        id: staff.id,
        username: staff.username,
        fullname: staff.fullname,
        phone: staff.phone,
        email: staff.email,
        specialization: body.specialization.trim(),
        role: staff.role.role_name,
        initialPassword,
      },
    };
  }

  async requestCustomerOtp(body: RequestCustomerOtpBodyDto) {
    const phone = this.normalizePhone(body.phone);
    if (phone.length < 8 || phone.length > 15) {
      throw new UnprocessableEntityException('Số điện thoại không hợp lệ');
    }
    const otpSession = this.authOtpService.issueOtp(phone);
    return {
      message: 'Cung cấp mã OTP thành công',
      data: {
        phone,
        otp: otpSession.code,
      },
    };
  }

  async customerLogin(body: CustomerLoginBodyDto) {
    const phone = this.normalizePhone(body.phone);
    if (phone.length < 8 || phone.length > 15) {
      throw new UnprocessableEntityException('Số điện thoại không hợp lệ');
    }

    this.authOtpService.verifyOtp(phone, body.otp.trim());

    let customer = await this.authRepo.findCustomerByPhone(phone);
    let isNewCustomer = false;

    if (!customer) {
      customer = await this.authRepo.createCustomerProfile({
        phone,
        customer_name: body.customerName?.trim() || `Khach hang ${phone}`,
        address: body.address?.trim(),
      });
      isNewCustomer = true;
    }

    const tokens = await this.generateCustomerTokens(customer);

    return {
      message: 'Đăng nhập thành công',
      ...tokens,
    };
  }

  async registerCustomerProfile(body: UpsertCustomerBodyDto) {
    const normalizedPhone = this.normalizePhone(body.phone);
    if (normalizedPhone.length < 8 || normalizedPhone.length > 15) {
      throw new UnprocessableEntityException('Số điện thoại không hợp lệ');
    }

    const existingCustomer =
      await this.authRepo.findCustomerByPhone(normalizedPhone);

    if (existingCustomer) {
      return {
        message: 'Khách hàng đã tồn tại',
        isNew: false,
        data: existingCustomer,
      };
    }

    const customer = await this.authRepo.createCustomerProfile({
      phone: normalizedPhone,
      customer_name:
        body.customerName?.trim() || `Khach hang ${normalizedPhone}`,
      address: body.address?.trim(),
    });

    return {
      message: 'Khoi tao ho so khach hang thanh cong',
      isNew: true,
      data: customer,
    };
  }

  async validateUser(username: string, pass: string): Promise<any> {
    const user = await this.authRepo.findUserByEmail(username);
    if (user && user.password === pass) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }
}
