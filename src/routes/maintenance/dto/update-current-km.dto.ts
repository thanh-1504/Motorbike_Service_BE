import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateCurrentKmBodySchema = z.object({
  vehicle_id: z.coerce.number().int().positive(),
  current_km: z.coerce.number().int().nonnegative(),
});

export type UpdateCurrentKmBody = z.infer<typeof UpdateCurrentKmBodySchema>;

export class UpdateCurrentKmDto extends createZodDto(
  UpdateCurrentKmBodySchema,
) {}
