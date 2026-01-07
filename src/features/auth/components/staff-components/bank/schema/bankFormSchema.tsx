import { z } from 'zod';

export const bankFormSchema = z.object({
  accountName: z
    .string()
    .min(1, 'Account Name is required')
    .max(100, 'Account Name must be less than 100 characters'),

  bsbNumber: z.string().min(1, 'BSB Number is required'),
  accountNumber: z
    .string()
    .min(1, 'Account Number is required')
    .regex(/^\d+$/, 'Account Number must contain only numbers')
    .max(12, 'Account Number must be less than 12 digits'),

  bankName: z
    .string()
    .min(1, 'Bank Name is required')
    .max(100, 'Bank Name must be less than 100 characters'),
});

export type BankFormValues = z.infer<typeof bankFormSchema>;
