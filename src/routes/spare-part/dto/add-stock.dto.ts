import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const AddStockBodySchema = z.object({
  quantity: z.coerce.number().int().positive(),
  cost_price: z.coerce.number().nonnegative(),
  supplier_note: z.string().trim().min(1).max(255).optional(),
});

export type AddStockBody = z.infer<typeof AddStockBodySchema>;

export class AddStockDto extends createZodDto(AddStockBodySchema) {}
