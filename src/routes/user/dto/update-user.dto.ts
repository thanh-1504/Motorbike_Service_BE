import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateUserBodySchema = z
  .object({
    fullname: z.string().trim().min(1).max(100).optional(),
    phone: z.string().trim().min(8).max(15).optional(),
    email: z.string().trim().email().max(255).optional(),
    specialization: z.string().trim().max(100).optional(),
    role_id: z.coerce.number().int().positive().optional(),
    is_active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateUserBody = z.infer<typeof UpdateUserBodySchema>;

export class UpdateUserDto extends createZodDto(UpdateUserBodySchema) {}
