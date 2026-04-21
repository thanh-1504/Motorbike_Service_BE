import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetMaintenancePlanQuerySchema = z.object({
  vehicle_id: z.coerce.number().int().positive().optional(),
});

export type GetMaintenancePlanQuery = z.infer<
  typeof GetMaintenancePlanQuerySchema
>;

export class GetMaintenancePlanQueryDto extends createZodDto(
  GetMaintenancePlanQuerySchema,
) {}
