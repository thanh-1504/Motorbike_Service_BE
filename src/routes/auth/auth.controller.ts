import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { Public } from 'src/shared/decorators/public.decorator';
import { AuthService } from './auth.service';
import { CustomerLoginBodyDto } from './dto/customer-login.dto';
import { RegisterStaffBodyDto } from './dto/register-staff.dto';
import { RequestCustomerOtpBodyDto } from './dto/request-customer-otp.dto';
import { StaffLoginBodyDto } from './dto/staff-login.dto';
import { UpsertCustomerBodyDto } from './dto/upsert-customer.dto';
import { LocalAuthGuard } from './local-auth.guard';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('/staff/login')
  @UseGuards(LocalAuthGuard)
  staffLogin(@Body() body: StaffLoginBodyDto) {
    return this.authService.staffLogin(body);
  }

  @Post('/staff/register')
  registerStaff(@Body() body: RegisterStaffBodyDto) {
    return this.authService.registerStaff(body);
  }

  @Post('/customers/request-otp')
  requestCustomerOtp(@Body() body: RequestCustomerOtpBodyDto) {
    return this.authService.requestCustomerOtp(body);
  }

  @Post('/customers/login')
  @UseGuards(LocalAuthGuard)
  customerLogin(@Body() body: CustomerLoginBodyDto) {
    return this.authService.customerLogin(body);
  }

  @Post('/customers/register')
  registerCustomer(@Body() body: UpsertCustomerBodyDto) {
    return this.authService.registerCustomerProfile(body);
  }
}
