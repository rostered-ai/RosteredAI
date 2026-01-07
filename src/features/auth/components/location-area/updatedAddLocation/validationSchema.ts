import { z } from 'zod';
import Messages from '@/constants/messages';
import Regex from '@/utils/regex';
import { validateAustralianMobile } from '@/utils/utility';

const requiredString = (fieldName: string) =>
    z.string().min(1, { message: `${fieldName}` });

export const locationFormSchema = z.object({
    tenantLocationId: z.string().optional().nullable(),
    tenantId: z.string().optional().nullable(),
    status: z.number().optional(),
    createdBy: z.string().nullable().optional(),
    modifiedBy: z.preprocess((val) => val ? String(val) : null, z.string().optional().nullable()),
    locationName: requiredString(Messages.LOCATIONS.name.required)
        .max(100, { message: 'Location name must be at most 100 characters' })
        .regex(/^(?!.* {2})[A-Za-z0-9]+(?: [A-Za-z0-9]+)*$/, {
            message: 'Location name can only contain letters, numbers, and single spaces between words',
        }),
    addressLine1: requiredString(Messages.LOCATIONS.addressLine1.required).max(100),
    addressLine2: z.string().max(100).optional(),
    lattitude: z.union([z.string(), z.null()]).optional(),
    longitude: z.union([z.string(), z.null()]).optional(),
    city: requiredString(Messages.LOCATIONS.suburb.required).max(100),
    state: requiredString(Messages.LOCATIONS.state.required).max(100),
    postalCode: z.preprocess(
        (val) => {
            if (typeof val === 'string' && val.trim() !== '') {
                const num = Number(val);
                return isNaN(num) ? val : num;
            }
            if (typeof val === 'string' && val.trim() === '') {
                return undefined;
            }
            return val;
        },
        z.number({
            required_error: Messages.LOCATIONS.postcode.required,
            invalid_type_error: Messages.LOCATIONS.postcode.invalid
        })
            .int({ message: Messages.LOCATIONS.postcode.invalid })
            .refine((val) => val >= 1000 && val <= 9999, {
                message: Messages.LOCATIONS.postcode.invalid
            })
    ),
    tblUserId: z.string().optional(),
    contactPersonFirstName: requiredString(Messages.LOCATION_SETUP.contactFirstName.required)
        .max(100, { message: 'First name must be at most 100 characters' })
        .regex(/^[A-Za-z]+$/, { message: 'Only alphabetic characters are allowed in first name' }),
    contactPersonLastName: requiredString(Messages.LOCATION_SETUP.contactLastName.required)
        .max(100, { message: 'Last name must be at most 100 characters' })
        .regex(/^[A-Za-z]+$/, { message: 'Only alphabetic characters are allowed in last name' }),
    contactPersonPhone: z
        .string()
        .superRefine((val, ctx) => {
            const error = validateAustralianMobile(
                val,
                Messages.LOCATION_SETUP.contactMobile.required,
                Messages.LOCATION_SETUP.contactMobile.invalid,
                false
            );
            if (error) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: error,
                });
            }
        }),
    contactPersonEmail: requiredString(Messages.LOCATION_SETUP.contactEmail.required).regex(Regex.email, {
        message: Messages.LOCATION_SETUP.contactEmail.invalid
    }),
    industry: z.string().optional(),
    awardsApplicable: z.array(z.string()).optional().default([]),
    locationCapacity: z.preprocess(
        (val) => {
            if (val === null || val === undefined || val === '') return undefined;
            const num = Number(val);
            return isNaN(num) ? undefined : num;
        },
        z.number({
            invalid_type_error: 'Location capacity must be a number',
        }).min(1, { message: 'Location capacity must be at least 1' })
    ).optional(),
    dynamicQualifications: z
        .preprocess(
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
                z.number({
                    required_error: 'Required staff is required',
                    invalid_type_error: 'Required staff must be a number',
                }).min(1, { message: 'Required staff must be at least 1' })
            ),
        ),
    staffRatios: z.array(
        z.object({
            minAttendees: z.number().nullable(),
            maxAttendees: z.number().nullable(),
            requiredStaff: z.number().nullable(),
        }).superRefine((data, ctx) => {
            if (data.minAttendees !== null && data.maxAttendees !== null) {
                if (data.minAttendees > data.maxAttendees) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: "Minimum attendees cannot be greater than maximum attendees",
                        path: ["minAttendees"]
                    });
                }
            }

            if (data.minAttendees !== null) {
                if (data.minAttendees < 1) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: "Minimum attendees must be at least 1",
                        path: ["minAttendees"]
                    });
                }
            }

            if (data.maxAttendees !== null) {
                if (data.maxAttendees < 1) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: "Maximum attendees must be at least 1",
                        path: ["maxAttendees"]
                    });
                }
            }

            if (data.requiredStaff !== null) {
                if (data.requiredStaff < 1) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: "Required staff must be at least 1",
                        path: ["requiredStaff"]
                    });
                }
            }
        })
    ).superRefine((staffRatios, ctx) => {
        const validRatios = staffRatios.filter(ratio =>
            ratio.minAttendees !== null &&
            ratio.maxAttendees !== null
        );

        console.log('Validating staff ratios:', validRatios);

        for (let i = 0; i < validRatios.length; i++) {
            for (let j = i + 1; j < validRatios.length; j++) {
                const ratio1 = validRatios[i];
                const ratio2 = validRatios[j];

                const overlap = !(ratio1.maxAttendees! < ratio2.minAttendees! || ratio2.maxAttendees! < ratio1.minAttendees!);

                if (overlap) {
                    const ratio1Index = staffRatios.indexOf(ratio1);
                    const ratio2Index = staffRatios.indexOf(ratio2);

                    console.log(`Overlap detected between ratio ${ratio1Index} (${ratio1.minAttendees}-${ratio1.maxAttendees}) and ratio ${ratio2Index} (${ratio2.minAttendees}-${ratio2.maxAttendees})`);

                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: `Range ${ratio2.minAttendees}-${ratio2.maxAttendees} overlaps with existing range ${ratio1.minAttendees}-${ratio1.maxAttendees}`,
                        path: [ratio2Index, "minAttendees"]
                    });
                }
            }
        }
    }),
});

export type LocationFormValues = z.infer<typeof locationFormSchema>;