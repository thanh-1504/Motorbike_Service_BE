import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateBannerBodySchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    image_url: z.string().trim().url().max(500),
    link_url: z.string().trim().url().max(500).optional(),
    sort_order: z.coerce.number().int().default(0),
    is_active: z.boolean().default(true),
    start_date: z.coerce.date().optional(),
    end_date: z.coerce.date().optional(),
  })
  .refine(
    (data) =>
      !data.start_date || !data.end_date || data.end_date > data.start_date,
    { message: 'end_date must be after start_date', path: ['end_date'] },
  );

export type CreateBannerBody = z.infer<typeof CreateBannerBodySchema>;

export class CreateBannerDto extends createZodDto(CreateBannerBodySchema) {}
