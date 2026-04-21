import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
@Injectable()
export class HashingService {
  constructor() {}
  hash(password: string) {
    return bcrypt.hash(password, 12);
  }
  compare(candidatePassword: string, password: string) {
    return bcrypt.compare(candidatePassword, password);
  }
}
