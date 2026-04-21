import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateAppointmentBodySchema = z.object({
  appointment_time: z.coerce.date().refine((value) => value.getTime() > Date.now(), {
    message: 'appointment_time must be a future date',
  }),
  symptom_note: z.string().trim().min(1).optional(),
  vehicle_id: z.coerce.number().int().positive().optional(),
  technician_id: z.coerce.number().int().positive().optional(),
});

export type CreateAppointmentBody = z.infer<typeof CreateAppointmentBodySchema>;

export class CreateAppointmentDto extends createZodDto(
  CreateAppointmentBodySchema,
) {}
