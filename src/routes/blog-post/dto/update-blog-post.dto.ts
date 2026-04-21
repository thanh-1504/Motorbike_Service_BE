import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateBlogPostBodySchema = z
  .object({
    title: z.string().trim().min(1).max(300).optional(),
    content: z.string().trim().min(1).optional(),
    thumbnail: z.string().trim().url().max(500).optional(),
    category_id: z.coerce.number().int().positive().optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'HIDDEN']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateBlogPostBody = z.infer<typeof UpdateBlogPostBodySchema>;

export class UpdateBlogPostDto extends createZodDto(UpdateBlogPostBodySchema) {}
