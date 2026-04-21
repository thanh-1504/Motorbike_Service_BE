import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateBannerBodySchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    image_url: z.string().trim().url().max(500).optional(),
    link_url: z.string().trim().url().max(500).optional(),
    sort_order: z.coerce.number().int().optional(),
    is_active: z.boolean().optional(),
    start_date: z.coerce.date().optional(),
    end_date: z.coerce.date().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  })
  .refine(
    (data) =>
      !data.start_date || !data.end_date || data.end_date > data.start_date,
    { message: 'end_date must be after start_date', path: ['end_date'] },
  );

export type UpdateBannerBody = z.infer<typeof UpdateBannerBodySchema>;

export class UpdateBannerDto extends createZodDto(UpdateBannerBodySchema) {}
