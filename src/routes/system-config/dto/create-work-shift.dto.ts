import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateWorkShiftBaseSchema = z.object({
  day_of_week: z.coerce.number().int().min(0).max(6),
  start_hour: z.coerce.number().int().min(0).max(23),
  end_hour: z.coerce.number().int().min(0).max(24),
  max_vehicles: z.coerce.number().int().positive(),
});

export const CreateWorkShiftBodySchema = CreateWorkShiftBaseSchema.refine((data) => data.end_hour > data.start_hour, {
    message: 'Giờ kết thúc phải lớn hơn giờ bắt đầu',
    path: ['end_hour'],
  });

export type CreateWorkShiftBody = z.infer<typeof CreateWorkShiftBodySchema>;

export class CreateWorkShiftDto extends createZodDto(
  CreateWorkShiftBodySchema,
) {}
