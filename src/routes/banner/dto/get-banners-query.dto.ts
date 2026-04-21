import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetBannersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  is_active: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
});

export type GetBannersQuery = z.infer<typeof GetBannersQuerySchema>;

export class GetBannersQueryDto extends createZodDto(GetBannersQuerySchema) {}
