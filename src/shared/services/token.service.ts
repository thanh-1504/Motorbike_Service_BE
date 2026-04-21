import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  signAccessToken(payload: Record<string, unknown>) {
    // @ts-ignore
    return this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: this.configService.get<string>('ACCESS_TOKEN_EXPIRES_IN'),
    });
  }
  signRefreshToken(payload: Record<string, unknown>) {
    // @ts-ignore
    return this.jwtService.sign(payload as object, {
      secret: this.configService.get<string>('JWT_REFRESHTOKEN_SECRET'),
      expiresIn: this.configService.get<string>('JWT_REFRESHTOKEN_EXPIRES_IN'),
    });
  }
}
