import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RequestCustomerOtpBodySchema = z.object({
  phone: z.string().trim().min(8).max(15),
});

export type RequestCustomerOtpBody = z.infer<
  typeof RequestCustomerOtpBodySchema
>;

export class RequestCustomerOtpBodyDto extends createZodDto(
  RequestCustomerOtpBodySchema,
) {}
