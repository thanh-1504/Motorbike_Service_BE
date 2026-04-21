import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CustomerLoginBodySchema = z.object({
  phone: z.string().trim().min(8).max(15),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'OTP chỉ bao gồm 6 kí tự'),
  customerName: z.string().trim().min(1).max(100).optional(),
  address: z.string().trim().max(500).optional(),
});

export type CustomerLoginBody = z.infer<typeof CustomerLoginBodySchema>;

export class CustomerLoginBodyDto extends createZodDto(
  CustomerLoginBodySchema,
) {}
