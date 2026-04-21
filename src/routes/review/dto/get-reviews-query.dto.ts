import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetReviewsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type GetReviewsQuery = z.infer<typeof GetReviewsQuerySchema>;

export class GetReviewsQueryDto extends createZodDto(GetReviewsQuerySchema) {}
