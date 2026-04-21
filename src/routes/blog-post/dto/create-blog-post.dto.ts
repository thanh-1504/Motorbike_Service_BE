import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateBlogPostBodySchema = z.object({
  title: z.string().trim().min(1).max(300),
  content: z.string().trim().min(1),
  thumbnail: z.string().trim().url().max(500).optional(),
  category_id: z.coerce.number().int().positive().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'HIDDEN']).default('DRAFT'),
});

export type CreateBlogPostBody = z.infer<typeof CreateBlogPostBodySchema>;

export class CreateBlogPostDto extends createZodDto(CreateBlogPostBodySchema) {}
