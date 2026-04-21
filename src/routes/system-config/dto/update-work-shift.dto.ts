import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { CreateWorkShiftBaseSchema } from './create-work-shift.dto';

export const UpdateWorkShiftBodySchema = CreateWorkShiftBaseSchema.partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Cần ít nhất một trường để cập nhật',
  })
  .refine(
    (data) => {
      if (data.start_hour !== undefined && data.end_hour !== undefined) {
        return data.end_hour > data.start_hour;
      }
      return true; // Sẽ được kiểm tra chéo với data cũ trong service
    },
    {
      message: 'Giờ kết thúc phải lớn hơn giờ bắt đầu',
      path: ['end_hour'],
    },
  );

export type UpdateWorkShiftBody = z.infer<typeof UpdateWorkShiftBodySchema>;

export class UpdateWorkShiftDto extends createZodDto(
  UpdateWorkShiftBodySchema,
) {}
