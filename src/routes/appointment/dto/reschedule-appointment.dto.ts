import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RescheduleAppointmentBodySchema = z.object({
  newTime: z.coerce.date(),
});

export class RescheduleAppointmentDto extends createZodDto(
  RescheduleAppointmentBodySchema,
) {}
