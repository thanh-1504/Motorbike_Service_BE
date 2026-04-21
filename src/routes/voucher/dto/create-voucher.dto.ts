import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateVoucherBodySchema = z
  .object({
    code: z.string().trim().min(1).max(50),
    discount_type: z.enum(['PERCENTAGE', 'FIXED']),
    discount_value: z.coerce.number().positive(),
    max_discount: z.coerce.number().nonnegative().optional(),
    min_order_value: z.coerce.number().nonnegative().optional(),
    usage_limit: z.coerce.number().int().positive().optional(),
    start_date: z.coerce.date(),
    end_date: z.coerce.date(),
    conditions_note: z.string().trim().min(1).max(2000).optional(),
  })
  .refine((data) => data.end_date > data.start_date, {
    message: 'end_date must be after start_date',
    path: ['end_date'],
  })
  .refine(
    (data) =>
      data.discount_type !== 'PERCENTAGE' ||
      (data.discount_value > 0 && data.discount_value <= 100),
    {
      message: 'discount_value for PERCENTAGE must be between 1 and 100',
      path: ['discount_value'],
    },
  );

export type CreateVoucherBody = z.infer<typeof CreateVoucherBodySchema>;

export class CreateVoucherDto extends createZodDto(CreateVoucherBodySchema) {}
