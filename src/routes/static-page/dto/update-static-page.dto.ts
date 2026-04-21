import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateStaticPageBodySchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
        message: 'slug must be lowercase kebab-case (e.g. gioi-thieu)',
      })
      .optional(),
    title: z.string().trim().min(1).max(200).optional(),
    content: z.string().trim().min(1).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateStaticPageBody = z.infer<typeof UpdateStaticPageBodySchema>;

export class UpdateStaticPageDto extends createZodDto(
  UpdateStaticPageBodySchema,
) {}
