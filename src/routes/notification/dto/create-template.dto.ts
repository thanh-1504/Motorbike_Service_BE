import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { NotificationType } from 'generated/prisma/enums';

export const CreateTemplateSchema = z.object({
  type: z.nativeEnum(NotificationType),
  content: z.string().trim().min(1),
});

export type CreateTemplateBody = z.infer<typeof CreateTemplateSchema>;

export class CreateTemplateDto extends createZodDto(CreateTemplateSchema) {}
