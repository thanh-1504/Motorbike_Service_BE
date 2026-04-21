import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetVouchersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  code: z.string().trim().min(1).max(50).optional(),
  status: z.enum(['ACTIVE', 'EXPIRED', 'DISABLED']).optional(),
});

export type GetVouchersQuery = z.infer<typeof GetVouchersQuerySchema>;

export class GetVouchersQueryDto extends createZodDto(GetVouchersQuerySchema) {}
