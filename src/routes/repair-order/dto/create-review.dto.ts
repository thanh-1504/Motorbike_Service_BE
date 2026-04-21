import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateReviewBodySchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(1).max(2000).optional(),
});

export type CreateReviewBody = z.infer<typeof CreateReviewBodySchema>;

export class CreateReviewDto extends createZodDto(CreateReviewBodySchema) {}
