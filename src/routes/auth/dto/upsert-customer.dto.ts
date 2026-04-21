import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpsertCustomerBodySchema = z.object({
  phone: z.string().trim().min(8).max(15),
  customerName: z.string().trim().min(1).max(100).optional(),
  address: z.string().trim().max(500).optional(),
});

export type UpsertCustomerBody = z.infer<typeof UpsertCustomerBodySchema>;

export class UpsertCustomerBodyDto extends createZodDto(
  UpsertCustomerBodySchema,
) {}
