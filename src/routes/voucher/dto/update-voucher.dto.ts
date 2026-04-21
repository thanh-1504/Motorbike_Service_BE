import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateVoucherBodySchema = z
  .object({
    code: z.string().trim().min(1).max(50).optional(),
    discount_type: z.enum(['PERCENTAGE', 'FIXED']).optional(),
    discount_value: z.coerce.number().positive().optional(),
    max_discount: z.coerce.number().nonnegative().optional(),
    min_order_value: z.coerce.number().nonnegative().optional(),
    usage_limit: z.coerce.number().int().positive().optional(),
    start_date: z.coerce.date().optional(),
    end_date: z.coerce.date().optional(),
    conditions_note: z.string().trim().min(1).max(2000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  })
  .refine(
    (data) =>
      !data.start_date || !data.end_date || data.end_date > data.start_date,
    {
      message: 'end_date must be after start_date',
      path: ['end_date'],
    },
  );

export type UpdateVoucherBody = z.infer<typeof UpdateVoucherBodySchema>;

export class UpdateVoucherDto extends createZodDto(UpdateVoucherBodySchema) {}
