import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateServiceBodySchema = z.object({
  service_name: z.string().trim().min(1).max(200),
  duration_minutes: z.coerce.number().int().min(1).max(1440),
  image_url: z.string().trim().url().max(500).optional(),
  price_manual: z.coerce.number().nonnegative(),
  price_scooter: z.coerce.number().nonnegative(),
  price_pkl: z.coerce.number().nonnegative(),
});

export type CreateServiceBody = z.infer<typeof CreateServiceBodySchema>;

export class CreateServiceDto extends createZodDto(CreateServiceBodySchema) {}
