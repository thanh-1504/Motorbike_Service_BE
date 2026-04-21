import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RegisterStaffBodySchema = z.object({
  fullname: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(8).max(15),
  specialization: z.string().trim().min(1).max(100),
  roleId: z.number().int().positive().optional(),
  roleName: z.string().trim().min(1).max(50).optional(),
  email: z.string().trim().email().max(255).optional(),
});

export type RegisterStaffBody = z.infer<typeof RegisterStaffBodySchema>;

export class RegisterStaffBodyDto extends createZodDto(
  RegisterStaffBodySchema,
) {}
