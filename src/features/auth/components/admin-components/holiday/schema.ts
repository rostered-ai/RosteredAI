import { z } from 'zod';
import dayjs from 'dayjs';

export const holidayItemSchema = z.object({
  holidayName: z.string().min(1, 'Holiday name is required'),
  date: z.string().min(1, 'Date is required'),
  tblHolidayDateId: z.string().optional(),
});

export const holidayFormSchema = z
  .object({
    templateName: z.string().min(1, 'Template name is required'),
    description: z.string().optional(),
    country: z.string().min(1, 'Country is required'),
    state: z.string().min(1, 'State is required'),
    year: z
      .string()
      .min(1, 'Year is required')
      .refine(
        (val) => Number(val) >= dayjs().year(),
        'Previous years are not allowed',
      ),
    holidays: z.array(holidayItemSchema).min(1, 'Add at least one holiday'),
  })
  .superRefine((data, ctx) => {
    const seenNames = new Map<string, number>();
    const seenDates = new Map<string, number>();

    data.holidays.forEach((holiday, index) => {
      if (!holiday.holidayName && !holiday.date) return;

      const normalizedDate = dayjs(holiday.date).format('YYYY-MM-DD');

      // Year validation
      if (
        holiday.date &&
        data.year &&
        dayjs(holiday.date).year().toString() !== data.year
      ) {
        ctx.addIssue({
          path: ['holidays', index, 'date'],
          message: `Holiday date must be in year ${data.year}`,
          code: z.ZodIssueCode.custom,
        });
      }

      // Duplicate date validation
      if (holiday.date) {
        const normalizedDate = dayjs(holiday.date).format('YYYY-MM-DD');

        if (seenDates.has(normalizedDate)) {
          ctx.addIssue({
            path: ['holidays', index, 'date'],
            message: 'Date already exists',
            code: z.ZodIssueCode.custom,
          });
        } else {
          seenDates.set(normalizedDate, index);
        }
      }

      // Duplicate name validation
      if (holiday.holidayName) {
        const normalizedName = holiday.holidayName.trim().toLowerCase();

        if (seenNames.has(normalizedName)) {
          ctx.addIssue({
            path: ['holidays', index, 'holidayName'],
            message: 'Holiday Name already exists',
            code: z.ZodIssueCode.custom,
          });
        } else {
          seenNames.set(normalizedName, index);
        }
      }
    });
  });

export type HolidayFormSchemaType = z.infer<typeof holidayFormSchema>;
