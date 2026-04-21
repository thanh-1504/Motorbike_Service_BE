import { z } from 'zod';

export const UserSchema = z.object({
  id: z.number().int().positive(),
  username: z.string().trim().min(1).max(50),
  password: z.string().min(1).max(255),
  fullname: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(1).max(15),
  email: z.string().trim().email().max(255),
  specialization: z.string().trim().min(1).max(100).nullable().optional(),
  role_id: z.number().int().positive(),
  is_active: z.boolean(),
  last_login: z.date().nullable(),
  created_at: z.date(),
});

export type User = z.infer<typeof UserSchema>;
