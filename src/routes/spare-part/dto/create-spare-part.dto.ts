import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateSparePartBodySchema = z.object({
  part_number: z.string().trim().min(1).max(50),
  part_name: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(2000).optional(),
  stock_quantity: z.coerce.number().int().nonnegative().default(0),
  min_stock_quantity: z.coerce.number().int().nonnegative().default(5),
  cost_price: z.coerce.number().nonnegative(),
  selling_price: z.coerce.number().nonnegative(),
  unit: z.string().trim().min(1).max(20).default('cái'),
});

export type CreateSparePartBody = z.infer<typeof CreateSparePartBodySchema>;

export class CreateSparePartDto extends createZodDto(
  CreateSparePartBodySchema,
) {}
