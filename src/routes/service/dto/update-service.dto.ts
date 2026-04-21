import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateServiceBodySchema = z
  .object({
    service_name: z.string().trim().min(1).max(200).optional(),
    duration_minutes: z.coerce.number().int().min(1).max(1440).optional(),
    image_url: z.string().trim().url().max(500).optional(),
    price_manual: z.coerce.number().nonnegative().optional(),
    price_scooter: z.coerce.number().nonnegative().optional(),
    price_pkl: z.coerce.number().nonnegative().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateServiceBody = z.infer<typeof UpdateServiceBodySchema>;

export class UpdateServiceDto extends createZodDto(UpdateServiceBodySchema) {}
