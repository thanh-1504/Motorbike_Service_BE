import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateSparePartBodySchema = z
  .object({
    part_number: z.string().trim().min(1).max(50).optional(),
    part_name: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().min(1).max(2000).optional(),
    min_stock_quantity: z.coerce.number().int().nonnegative().optional(),
    cost_price: z.coerce.number().nonnegative().optional(),
    selling_price: z.coerce.number().nonnegative().optional(),
    unit: z.string().trim().min(1).max(20).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateSparePartBody = z.infer<typeof UpdateSparePartBodySchema>;

export class UpdateSparePartDto extends createZodDto(
  UpdateSparePartBodySchema,
) {}
