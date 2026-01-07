import dayjs from 'dayjs';
import { z } from 'zod';

const leaveActionEnum = z.enum(['discourage', 'prevent']);

const optionalCountField = z
  .union([
    z
      .number({ invalid_type_error: 'Enter a valid number' })
      .min(0, 'Value cannot be negative'),

    z.literal(null),
  ])
  .optional();

export const eventFormSchema = z
  .object({
    eventId: z.string().optional().nullable(),
    tenantId: z.string().min(1, 'Missing tenant context'),
    eventName: z
      .string()
      .min(1, 'Event name is required')
      .max(100, 'Event name must be 100 characters or fewer'),
    locations: z
      .array(z.string())
      .min(1, 'Select at least one location'),
    areas: z
      .array(z.string())
      .min(1, 'Select at least one area'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    leaveAction: leaveActionEnum.default('prevent'),
    leaveType: z.string().min(1, 'Select a leave type'),
    maxLeaveRequests: optionalCountField,
    unavailabilityAction: leaveActionEnum.default('prevent'),
    maxUnavailabilityRequests: optionalCountField,
  })
  .superRefine((data, ctx) => {
    const start = dayjs(data.startDate);
    const end = dayjs(data.endDate);
    if (start.isValid() && end.isValid() && end.isBefore(start, 'day')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'End date cannot be earlier than start date',
      });
    }

    if (data.leaveAction === 'prevent') {
      if (data.maxLeaveRequests === null || data.maxLeaveRequests === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['maxLeaveRequests'],
          message: 'Enter the maximum number of leave requests',
        });
      }
    }

    if (data.unavailabilityAction === 'prevent') {
      if (
        data.maxUnavailabilityRequests === null ||
        data.maxUnavailabilityRequests === undefined
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['maxUnavailabilityRequests'],
          message: 'Enter the maximum number of unavailability requests',
        });
      }
    }
  });

export type EventFormValues = z.infer<typeof eventFormSchema>;
