import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetSparePartsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  part_name: z.string().trim().min(1).max(200).optional(),
  part_number: z.string().trim().min(1).max(50).optional(),
});

export type GetSparePartsQuery = z.infer<typeof GetSparePartsQuerySchema>;

export class GetSparePartsQueryDto extends createZodDto(
  GetSparePartsQuerySchema,
) {}
