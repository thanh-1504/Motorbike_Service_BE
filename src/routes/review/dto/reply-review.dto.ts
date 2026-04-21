import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReplyReviewBodySchema = z.object({
  replyText: z.string().trim().min(1),
});

export type ReplyReviewBody = z.infer<typeof ReplyReviewBodySchema>;

export class ReplyReviewDto extends createZodDto(ReplyReviewBodySchema) {}
