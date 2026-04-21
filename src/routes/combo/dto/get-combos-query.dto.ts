import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetCombosQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  combo_name: z.string().trim().min(1).max(200).optional(),
});

export type GetCombosQuery = z.infer<typeof GetCombosQuerySchema>;

export class GetCombosQueryDto extends createZodDto(GetCombosQuerySchema) {}
