import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  role_id: z.coerce.number().int().positive().optional(),
  is_active: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  search: z.string().trim().optional(),
});

export type GetUsersQuery = z.infer<typeof GetUsersQuerySchema>;

export class GetUsersQueryDto extends createZodDto(GetUsersQuerySchema) {}
