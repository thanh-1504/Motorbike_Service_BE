import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetReportQuerySchema = z
  .object({
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.endDate >= data.startDate;
      }
      return true;
    },
    {
      message: 'endDate phải lớn hơn hoặc bằng startDate',
      path: ['endDate'],
    },
  );

export type GetReportQuery = z.infer<typeof GetReportQuerySchema>;

export class GetReportQueryDto extends createZodDto(GetReportQuerySchema) {}
