import { z } from 'zod';

export const fairWorkFormSchema = z.object({
    awardName: z.string().min(1),
    awardCode: z.string().min(1),

    awardLabel: z
        .string()
        .trim()
        .min(1, 'Award Label is required'),

    awardDescription: z
        .string()
        .trim()
        .optional(),

    industry: z
        .string()
        .trim()
        .min(1, 'Industry is required'),

    effectiveFrom: z
        .string()
        .min(1, 'Effective date is required'),

    notes: z
        .string()
        .trim()
        .optional(),
});
export type FairWorkFormValues = z.infer<typeof fairWorkFormSchema>;
