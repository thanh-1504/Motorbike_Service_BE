import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { CreateVehicleBodySchema } from './create-vehicle.dto';

export const UpdateVehicleBodySchema = CreateVehicleBodySchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one field must be provided for update',
  },
);

export type UpdateVehicleBody = z.infer<typeof UpdateVehicleBodySchema>;

export class UpdateVehicleDto extends createZodDto(UpdateVehicleBodySchema) {}
