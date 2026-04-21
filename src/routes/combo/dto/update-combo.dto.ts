import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateComboBodySchema = z
  .object({
    combo_name: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().min(1).max(2000).optional(),
    image_url: z.string().trim().url().max(500).optional(),
    combo_price: z.coerce.number().nonnegative().optional(),
    serviceIds: z
      .array(z.coerce.number().int().positive())
      .min(1, 'At least one service must be provided')
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateComboBody = z.infer<typeof UpdateComboBodySchema>;

export class UpdateComboDto extends createZodDto(UpdateComboBodySchema) {}
