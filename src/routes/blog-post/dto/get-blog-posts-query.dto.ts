import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetBlogPostsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  category_id: z.coerce.number().int().positive().optional(),
  search: z.string().trim().min(1).max(300).optional(),
});

export type GetBlogPostsQuery = z.infer<typeof GetBlogPostsQuerySchema>;

export class GetBlogPostsQueryDto extends createZodDto(
  GetBlogPostsQuerySchema,
) {}
