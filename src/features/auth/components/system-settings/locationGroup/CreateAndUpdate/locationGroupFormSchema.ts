import Messages from '@/constants/messages';
import z from 'zod';

const requiredString = (fieldName: string) =>
  z.string().min(1, { message: `${fieldName}` });

export const locationGroupFormSchema = z.object({
  groupName: requiredString(Messages.LOCATIONS_GROUP.name.required)
    .max(100, { message: Messages.LOCATIONS_GROUP.name.length })
    .regex(/^(?!.* {2})[A-Za-z0-9]+(?: [A-Za-z0-9]+)*$/, {
      message: Messages.LOCATIONS_GROUP.name.regex,
    }),
  description: z
    .string()
    .max(500, { message: 'Max 500 chars allowed' })
    .optional()
    .default(''), // ensures empty string, not undefined
  selectedLocation: z
    .array(
      z.object({
        label: z.string(),
        value: z.string().nullable(),
      }),
    )
    .nullable()
    .optional(),
});
