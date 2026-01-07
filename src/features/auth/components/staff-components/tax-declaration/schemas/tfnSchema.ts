import { z } from 'zod';

const isValidTFN = (value: string) => {
  if (!/^\d{8,9}$/.test(value)) return false;

  const digits = value.split('').map(Number);
  const weights = [1, 4, 3, 7, 5, 8, 6, 9, 10];

  const sum = digits.reduce((acc, d, i) => acc + d * weights[i], 0);

  return sum % 11 === 0;
};

export const tfnSchema = z
  .object({
    tfnNumber: z
      .string()
      .trim()
      .optional()
      .nullable()
      .refine(
        (v) => !v || /^\d*$/.test(v),
        { message: 'TFN must contain numbers only' }
      )
      .refine(
        (v) => !v || v.length === 8 || v.length === 9,
        { message: 'TFN must be 8 or 9 digits long' }
      ),

    noTfn: z.boolean().default(false),

    missingReason: z
      .enum(['applied', 'under18', 'pension', 'refused'])
      .optional()
      .nullable(),

    payBasis: z.enum(['Full Time', 'Part Time', 'Casual']).optional(),

    residencyStatus: z.enum(['Australian', 'Foreign']).default('Australian'),

    incomeType: z.enum(['Salary', 'Holiday', 'Closely']).default('Salary'),

    employmentType: z.enum(['Employee']).default('Employee'),

    homeCountry: z.string().optional().nullable(),

    claimTaxFreeThreshold: z.boolean().default(true),
    claimZoneOrCarerOffset: z.boolean().default(false),
    confirmInfo: z.boolean().default(false),

    hasPreviousFamilyName: z.boolean(),
    previousFamilyName: z.string().optional().nullable(),
    hasHelpOrStudyLoan: z.boolean(),
    hasFinancialSupplementDebt: z.boolean(),

    tenentClaimZoneOrCarerOffset: z.boolean().nullable(),
    tenentClaimTaxFreeThreshold: z.boolean().nullable(),
    tenentHasHelpOrStudyLoan: z.boolean().nullable(),

    tblTenantId: z.string().optional().nullable(),
    tblStaffId: z.string().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.incomeType === 'Holiday') {
      if (!data.homeCountry || data.homeCountry.trim() === '') {
        ctx.addIssue({
          path: ['homeCountry'],
          message: 'Home country is required.',
          code: z.ZodIssueCode.custom,
        });
      }
    }
  });


export type TfnValues = z.infer<typeof tfnSchema>;
