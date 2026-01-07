import { z } from 'zod';

import Messages from '@/constants/messages';
import Regex from '@/utils/regex';
import { validateAustralianMobile } from '@/utils/utility';

const requiredString = (fieldName: string) =>
  z.string().min(1, { message: `${fieldName}` });

export const editLocationFormSchema = z.object({
  tenantLocationId: z.string().optional(),
  tblUserId: z.string().optional(),
  tenantId: z.string().optional(),
  lattitude: z.union([z.string(), z.null()]).optional(),
  longitude: z.union([z.string(), z.null()]).optional(),
  addressLine1: requiredString(Messages.LOCATIONS.addressLine1.required).max(
    100,
  ),
  addressLine2: z.string().max(100).optional(),
  city: requiredString(Messages.LOCATIONS.suburb.required).max(100),
  state: requiredString(Messages.LOCATIONS.state.required).max(100),
  country: z.string().optional().nullable(),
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
    z
      .number({
        required_error: Messages.LOCATIONS.postcode.required,
        invalid_type_error: Messages.LOCATIONS.postcode.invalid,
      })
      .int({ message: Messages.LOCATIONS.postcode.invalid })
      .refine((val) => val >= 1000 && val <= 9999, {
        message: Messages.LOCATIONS.postcode.invalid,
      }),
  ),
  locationCapacity: z.preprocess(
    (val) => {
      if (val === null || val === undefined || val === '') return undefined;
      if (typeof val === 'string') {
        if (!/^\d{1,100}$/.test(val)) return undefined;
        return val;
      }
      return undefined;
    },
    z
      .string()
      .max(100, { message: 'Location capacity must be at most 100 digits' })
      .regex(/^\d{1,100}$/, {
        message: 'Location capacity must be digits only',
      })
      .optional(),
  ),
  status: z.number().optional(),
  createdBy: z.string().optional().nullable(),
  modifiedBy: z.string().optional().nullable(),
  locationName: requiredString(Messages.LOCATIONS.name.required).max(100),
  industry: z.string().optional(),
  contactPersonFirstName: z.preprocess(
    (val) => val ?? '',
    requiredString(Messages.LOCATION_SETUP.contactFirstName.required)
      .max(100, { message: 'First name must be at most 100 characters' })
      .regex(/^[A-Za-z]+$/, {
        message: 'Only alphabetic characters are allowed in first name',
      }),
  ),
  contactPersonLastName: z.preprocess(
    (val) => val ?? '',
    requiredString(Messages.LOCATION_SETUP.contactLastName.required)
      .max(100, { message: 'Last name must be at most 100 characters' })
      .regex(/^[A-Za-z]+$/, {
        message: 'Only alphabetic characters are allowed in last name',
      }),
  ),
  contactPersonEmail: z.preprocess(
    (val) => val ?? '',
    requiredString(Messages.LOCATION_SETUP.contactEmail.required)
      .max(100, { message: 'Email must be at most 100 characters' })
      .regex(Regex.email, {
        message: Messages.LOCATION_SETUP.contactEmail.invalid,
      }),
  ),
  contactPersonPhone: z.string().superRefine((val, ctx) => {
    const error = validateAustralianMobile(
      val,
      Messages.LOCATION_SETUP.contactMobile.required,
      Messages.LOCATION_SETUP.contactMobile.invalid,
      false,
    );
    if (error) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: error,
      });
    }
  }),
});
