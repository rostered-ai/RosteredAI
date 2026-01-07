import { z } from 'zod';

import Messages from '@/constants/messages';

const requiredString = (fieldName: string) =>
  z.string().min(1, { message: `${fieldName}` });

export const areFormSchema = z.object({
  tenantAreaId: z.string().optional().nullable(),
  tenantLocationId: requiredString(
    Messages.AREA_SETUP.businessLocation.required,
  ),
  tenantId: z.string().optional(),
  status: z.number().optional(),
  createdBy: z.preprocess(
    (val) => (val ? String(val) : null),
    z.string().optional().nullable(),
  ),
  modifiedBy: z.preprocess(
    (val) => (val ? String(val) : null),
    z.string().optional().nullable(),
  ),
  areaName: requiredString(Messages.AREA_SETUP.areaName.required)
    .max(100, { message: 'Area name must be at most 100 characters' })
    .regex(/^(?!.* {2})[A-Za-z0-9]+(?: [A-Za-z0-9]+)*$/, {
      message:
        'Area name can only contain letters, numbers, and single spaces between words',
    }),
  areaGroup: z.string().optional(),
  addTagAndColors: z.string().optional(),
  tblStaffId: z.preprocess((val) => {
    if (Array.isArray(val)) {
      return val.map((item) => item);
    }
    return val;
  }, z.array(z.string()).optional().default([])),
  manager: z.preprocess((val) => {
    if (Array.isArray(val)) {
      return val.map((item) => item);
    }
    return val;
  }, z.array(z.string()).optional().default([])),
  trainingReq: z.array(z.string()).optional().default([]),
  areaCapacity: z
    .preprocess(
      (val) => {
        if (val === null || val === undefined || val === '') return undefined;
        const num = Number(val);
        return isNaN(num) ? undefined : num;
      },
      z
        .number({
          invalid_type_error: 'Location capacity must be a number',
        })
        .min(1, { message: 'Location capacity must be at least 1' }),
    )
    .optional(),
  dynamicQualifications: z.preprocess(
    (val) => {
      if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
        const entries = Object.entries(val as Record<string, any>);
        return entries.reduce(
          (acc, [key, value]) => {
            const number = Number(value);
            acc[key] = isNaN(number) ? undefined : number;
            return acc;
          },
          {} as Record<string, number | undefined>,
        );
      }
      return val;
    },
    z.record(
      z
        .number({
          required_error: 'Required staff is required',
          invalid_type_error: 'Required staff must be a number',
        })
        .min(1, { message: 'Required staff must be at least 1' }),
    ),
  ),
  qualification: z.string().optional(),
  type: z.string().optional(),
  staffRatio: z
    .array(
      z
        .object({
          minAttendees: z.number().nullable(),
          maxAttendees: z.number().nullable(),
          requiredStaff: z.number().nullable(),
        })
        .superRefine((data, ctx) => {
          const addIssue = (path: string, message: string) =>
            ctx.addIssue({ code: z.ZodIssueCode.custom, message, path: [path] });

          const validateRange = (
            value: number | null,
            path: string,
            label: string
          ) => {
            if (value === null) return;
            if (value < 1) addIssue(path, `${label} must be at least 1`);
            else if (value > 5555) addIssue(path, `${label} cannot exceed 5555`);
          };

          // ✅ Validate numeric ranges
          validateRange(data.minAttendees, 'minAttendees', 'Minimum attendees');
          validateRange(data.maxAttendees, 'maxAttendees', 'Maximum attendees');
          validateRange(data.requiredStaff, 'requiredStaff', 'Required staff');

          // ✅ Cross-field rule
          if (
            data.minAttendees !== null &&
            data.maxAttendees !== null &&
            data.minAttendees > data.maxAttendees
          ) {
            addIssue(
              'minAttendees',
              'Minimum attendees cannot be greater than maximum attendees'
            );
          }
        })
    )
    .superRefine((staffRatios, ctx) => {
      const validRatios = staffRatios.filter(
        (r) => r.minAttendees !== null && r.maxAttendees !== null
      );

      const checkOverlap = (
        a: { minAttendees: number | null; maxAttendees: number | null },
        b: { minAttendees: number | null; maxAttendees: number | null }
      ) =>
        !(
          (a.maxAttendees ?? 0) < (b.minAttendees ?? 0) ||
          (b.maxAttendees ?? 0) < (a.minAttendees ?? 0)
        );

      validRatios.forEach((ratio1, i) => {
        validRatios.slice(i + 1).forEach((ratio2) => {
          if (checkOverlap(ratio1, ratio2)) {
            const idx1 = staffRatios.indexOf(ratio1);
            const idx2 = staffRatios.indexOf(ratio2);

            console.log(
              `Overlap detected between ratio ${idx1} (${ratio1.minAttendees}-${ratio1.maxAttendees}) and ratio ${idx2} (${ratio2.minAttendees}-${ratio2.maxAttendees})`
            );

            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Range ${ratio2.minAttendees}-${ratio2.maxAttendees} overlaps with existing range ${ratio1.minAttendees}-${ratio1.maxAttendees}`,
              path: [idx2, 'minAttendees'],
            });
          }
        });
      });
    }),
});

export type AreaFormValues = z.infer<typeof areFormSchema>;
