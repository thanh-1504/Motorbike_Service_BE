import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateUserBodySchema = z.object({
  fullname: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(8).max(15),
  email: z.string().trim().email().max(255).optional(),
  specialization: z.string().trim().max(100).optional().default(''),
  role_id: z.coerce.number().int().positive(),
});

export type CreateUserBody = z.infer<typeof CreateUserBodySchema>;

export class CreateUserDto extends createZodDto(CreateUserBodySchema) {}
