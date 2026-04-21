import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateStaticPageBodySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: 'slug must be lowercase kebab-case (e.g. gioi-thieu)',
    }),
  title: z.string().trim().min(1).max(200),
  content: z.string().trim().min(1),
});

export type CreateStaticPageBody = z.infer<typeof CreateStaticPageBodySchema>;

export class CreateStaticPageDto extends createZodDto(
  CreateStaticPageBodySchema,
) {}
