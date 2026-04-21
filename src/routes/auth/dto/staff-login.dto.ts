import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const StaffLoginBodySchema = z
  .object({
    username: z.string().trim().min(1).max(50).optional(),
    email: z.string().trim().email().optional(),
    password: z.string().min(1).max(255),
  })
  .superRefine(({ username, email }, ctx) => {
    if (!username && !email) {
      ctx.addIssue({
        code: 'custom',
        message: 'Phải cung cấp username hoặc email',
        path: ['username'],
      });
      ctx.addIssue({
        code: 'custom',
        message: 'Phải cung cấp username hoặc email',
        path: ['email'],
      });
   
  }
   else if (username !== undefined && email !== undefined)
      ctx.addIssue({
        code: 'custom',
        message: 'Chỉ cung cấp 1 trong 2 field là username hoặc email',
        path: ['email | username'],
      });
});

export type StaffLoginBody = z.infer<typeof StaffLoginBodySchema>;

export class StaffLoginBodyDto extends createZodDto(StaffLoginBodySchema) {}
