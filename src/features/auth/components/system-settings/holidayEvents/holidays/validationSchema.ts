import { z } from 'zod';

export const extraHolidaySchema = z.object({
  id: z.string().optional(),
  holidayName: z.string().optional(),
  date: z.string().optional(),
});

export const addHolidaySchema = z
  .object({
    locations: z.array(z.string()).min(1, 'Select at least one location'),
    copyFromCalendar: z.boolean(),
    region: z.string().optional(),
    selectedHolidayIds: z.array(z.string()).optional(),
    extraHolidays: z.array(extraHolidaySchema).optional(),
    extraHoliday: extraHolidaySchema.optional(),
    overlapHoliday: z.boolean(),
    publicHolidayRates: z.boolean(),
    operationalStatus: z.boolean(),
    operationalAsUsual: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.copyFromCalendar) {
      validateCalendarSelection(data, ctx);
      return;
    }
    validateExtraHolidays(data, ctx);
  });

const validateCalendarSelection = (data: any, ctx: z.RefinementCtx) => {
  if (!data.region) {
    ctx.addIssue({
      path: ['region'],
      message: 'Public holiday region is required',
      code: z.ZodIssueCode.custom,
    });
  }

  if (
    data.region &&
    (!data.selectedHolidayIds || data.selectedHolidayIds.length === 0)
  ) {
    ctx.addIssue({
      path: ['selectedHolidayIds'],
      message: 'Select at least one holiday',
      code: z.ZodIssueCode.custom,
    });
  }
};

const validateExtraHolidays = (data: any, ctx: z.RefinementCtx) => {
  const extraHolidays = data.extraHolidays ?? [];
  const hasExtraHolidays = extraHolidays.length > 0;

  if (!hasExtraHolidays) {
    ctx.addIssue({
      path: ['extraHolidays'],
      message: 'Add at least one extra holiday',
      code: z.ZodIssueCode.custom,
    });

    const extra = data.extraHoliday;

    if (!extra?.holidayName?.trim()) {
      ctx.addIssue({
        path: ['extraHoliday', 'holidayName'],
        message: 'Holiday name is required',
        code: z.ZodIssueCode.custom,
      });
    }

    if (!extra?.date) {
      ctx.addIssue({
        path: ['extraHoliday', 'date'],
        message: 'Date is required',
        code: z.ZodIssueCode.custom,
      });
    }
  }
};

export type AddHolidayFormType = z.infer<typeof addHolidaySchema>;
