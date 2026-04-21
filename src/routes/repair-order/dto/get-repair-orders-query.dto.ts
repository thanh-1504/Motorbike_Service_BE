import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetRepairOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z
    .enum([
      'IN_PROGRESS',
      'PENDING_QUOTE',
      'PENDING_PARTS',
      'COMPLETED',
      'PAID',
      'CANCELLED',
    ])
    .optional(),
});

export type GetRepairOrdersQuery = z.infer<typeof GetRepairOrdersQuerySchema>;

export class GetRepairOrdersQueryDto extends createZodDto(
  GetRepairOrdersQuerySchema,
) {}
