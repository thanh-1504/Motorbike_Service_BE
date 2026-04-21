import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetNotificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  customer_id: z.coerce.number().int().positive().optional(),
});

export type GetNotificationsQuery = z.infer<typeof GetNotificationsQuerySchema>;

export class GetNotificationsQueryDto extends createZodDto(
  GetNotificationsQuerySchema,
) {}
