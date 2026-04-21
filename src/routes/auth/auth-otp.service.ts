import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { randomInt } from 'crypto';

type OtpSession = {
  code: string;
  expiresAt: number;
  attemptsLeft: number;
};

@Injectable()
export class AuthOtpService {
  private readonly otpTtlMs = 5 * 60 * 1000;
  private readonly sessions = new Map<string, OtpSession>();

  issueOtp(phone: string) {
    const code = randomInt(100000, 1000000).toString();
    this.sessions.set(phone, {
      code,
      expiresAt: Date.now() + this.otpTtlMs,
      attemptsLeft: 5,
    });

    return {
      code,
      expiresInSeconds: Math.floor(this.otpTtlMs / 1000),
    };
  }

  verifyOtp(phone: string, otp: string) {
    const session = this.sessions.get(phone);

    if (!session || session.expiresAt < Date.now()) {
      this.sessions.delete(phone);
      throw new UnauthorizedException('Mã OTP không hợp lệ hoặc đã hết hạn');
    }

    if (session.attemptsLeft <= 0) {
      this.sessions.delete(phone);
      throw new BadRequestException('Quá số lần nhập OTP. Hãy lấy OTP mới');
    }

    if (session.code !== otp) {
      session.attemptsLeft -= 1;
      this.sessions.set(phone, session);
      throw new UnauthorizedException('Mã OTP không hợp lệ hoặc đã hết hạn');
    }
    this.sessions.delete(phone);
  }
}
