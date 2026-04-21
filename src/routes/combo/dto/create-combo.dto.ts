import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateComboBodySchema = z.object({
  combo_name: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(2000).optional(),
  image_url: z.string().trim().url().max(500).optional(),
  combo_price: z.coerce.number().nonnegative(),
  serviceIds: z
    .array(z.coerce.number().int().positive())
    .min(1, 'At least one service must be provided'),
});

export type CreateComboBody = z.infer<typeof CreateComboBodySchema>;

export class CreateComboDto extends createZodDto(CreateComboBodySchema) {}
