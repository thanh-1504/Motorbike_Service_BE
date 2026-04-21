import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpsertSystemConfigBodySchema = z.object({
  config_value: z.string().trim().min(1),
  description: z.string().trim().max(255).optional(),
});

export type UpsertSystemConfigBody = z.infer<
  typeof UpsertSystemConfigBodySchema
>;

export class UpsertSystemConfigDto extends createZodDto(
  UpsertSystemConfigBodySchema,
) {}
