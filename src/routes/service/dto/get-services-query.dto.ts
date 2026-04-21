import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetServicesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  service_name: z.string().trim().min(1).max(200).optional(),
});

export type GetServicesQuery = z.infer<typeof GetServicesQuerySchema>;

export class GetServicesQueryDto extends createZodDto(GetServicesQuerySchema) {}
