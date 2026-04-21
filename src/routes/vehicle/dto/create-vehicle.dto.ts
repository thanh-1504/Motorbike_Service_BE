import { VehicleType } from 'generated/prisma/enums';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateVehicleBodySchema = z.object({
  license_plate: z.string().trim().min(1).max(20),
  brand: z.string().trim().min(1).max(50),
  vehicle_type: z.enum(VehicleType),
  model: z.string().trim().min(1).max(100).optional(),
  current_km: z.coerce.number().int().min(0).optional(),
});

export type CreateVehicleBody = z.infer<typeof CreateVehicleBodySchema>;

export class CreateVehicleDto extends createZodDto(CreateVehicleBodySchema) {}
