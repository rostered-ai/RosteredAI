import Messages from '@/constants/messages';
import { z } from 'zod';
import Regex from './regex';
import { FieldValidators } from './fieldPatterns';
import { validateAustralianMobile } from '@/utils/utility';

export const locationSchema = z.object({
  tenantLocationId: z.any(),
  tenantId: z.any(),
  lattitude: z.string().optional().nullable(),
  longitude: z.string().optional().nullable(),
  addressLine1: z
    .string()
    .min(1, Messages.LOCATIONS.addressLine1.required)
    .refine(
      (val) => !!val.trim() && FieldValidators.address.pattern.test(val),
      {
        message: FieldValidators.address.message,
      },
    ),
  addressLine2: z.string().regex(FieldValidators.address.pattern, {
    message: FieldValidators.address.message,
  }),
  city: z
    .string()
    .min(1, Messages.LOCATIONS.suburb.required)
    .refine((val) => !!val.trim() && FieldValidators.suburb.pattern.test(val), {
      message: FieldValidators.suburb.message,
    }),

  state: z.string().min(1, Messages.LOCATIONS.state.required),
  country: z.string().optional(),
  postalCode: z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return undefined;
      return typeof val === 'string' ? Number.parseInt(val, 10) : val;
    },
    z
      .number({
        required_error: Messages.LOCATIONS.postcode.required,
        invalid_type_error: Messages.LOCATIONS.postcode.required,
      })
      .refine(
        (val) => Regex.postalCode.test(val?.toString?.() ?? ''),
        Messages.LOCATIONS.postcode.invalid, // <-- Use your invalid message here
      ),
  ),
  locationCapacity: z.any().optional().nullable(),
  status: z.number().default(1),
  createdBy: z.any(),
  modifiedBy: z.any().nullable(),
  locationName: z
    .string()
    .min(1, Messages.LOCATIONS.name.required)
    .refine(
      (val) => !!val.trim() && FieldValidators.locationName.pattern.test(val),
      {
        message: FieldValidators.locationName.message,
      },
    ),

  industry: z.string().optional(),
  contactPersonName: z.string().optional(),
  contactPersonEmail: z
    .string()
    .optional()
    .or(z.string().email('Please enter a valid email address')),
  contactPersonPhone: z.string().optional().nullable(),
  shortCode: z.preprocess(
    (val) => (val == null ? '' : val),
    z
      .string()
      .min(1, Messages.LOCATIONS.shortCode.required)
      .refine(
        (val) => !!val.trim() && FieldValidators.shortCode.pattern.test(val),
        {
          message: FieldValidators.shortCode.message,
        },
      ),
  ),
});

export const emailSchema = z.object({
  template: z.string().min(1, 'Email template is required'),
  subject: z.string().refine((val) => val.trim().length > 0, {
    message: 'Subject Line is required.',
  }),
  body: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val !== '' && val !== '<p><br></p>', {
      message: 'Body content is required.',
    }),
});

export const messageSchema = z.object({
  id: z.string().optional(), // Optional because it might not be present during creation
  messageType: z.string().min(1, 'Message Type is required'),
  title: z.string().refine((val) => val.trim().length > 0, {
    message: 'Title is required.',
  }),
  content: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val !== '' && val !== '<p><br></p>', {
      message: 'Content is required.',
    }),
  status: z.number().optional(), // Optional for status
  startTime: z.string().nullable().optional(), // Nullable for scheduling
  expireTime: z.string().nullable().optional(), // Nullable for expiry
  createdBy: z.string().optional(), // Optional for createdBy
  creatorEmail: z.string().email('Invalid email').optional(), // Optional for creator email
  creatorFirstName: z.string().optional(), // Optional for creator first name
  creatorLastName: z.string().optional(), // Optional for creator last name
  createdDate: z.string().optional(), // Optional for created date
  modifiedBy: z.string().nullable().optional(), // Optional for modifiedBy
  modifiedDate: z.string().nullable().optional(), // Optional for modified date
  isDeleted: z.boolean().optional(), // Optional for isDeleted
});

export const staffPersonalDetailsSchema = z.object({
  FirstName: z.string().min(1, 'First name is required'),
  MiddleName: z.string().optional(),
  LastName: z.string().min(1, 'Last name is required'),
  PrefferedName: z.string().optional(),
  EmailAddress: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email address'),  
  MobileNumber: z
    .string()
    .min(1, 'Mobile number is required')
    .superRefine((value, ctx) => {
      const error = validateAustralianMobile(value);
      if (error) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: error,
        });
      }
    }),

  PhoneNumber: z
    .string()
    .optional()
    .superRefine((value, ctx) => {
      if (!value || value.trim() === '') return;

      const error = validateAustralianMobile(value);
      if (error) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: error,
        });
      }
    }),


  DateOfBirth: z.string().optional(),
  EmployeeStartDate: z.string().optional().nullable(),
  Gender: z.string().optional(),
  PayrollCesDt: z.string().optional(),
  AddressLine1: z.string().min(1, 'Address line 1 is required'),
  AddressLine2: z.string().optional(),
  City: z.string().min(1, 'City is required'),
  State: z.string().min(1, 'State is required'),
  PostCode: z.string().min(1, 'Postcode is required'),
  TimeClockPasscode: z
    .string()
    .optional() // Make the field optional
    .refine((value) => {
      if (!value || value.trim() === '') {
        return true;
      }

      const digitsOnly = value.replaceAll(/\D/g, '');
      return digitsOnly.length >= 4;
    }, 'Time clock passcode must be at least 4 digits'),
  PayrollId: z
    .string()
    .optional()
    .refine((value) => {
      if (!value || value.trim() === '') {
        return true;
      }

      return /^\d+$/.test(value);
    }, 'Payroll ID must contain only numbers'),
  IsDesktopLoginEnable: z.boolean(),
  Payroll: z.string().optional(),

  // Add other fields as needed
});

export const newEmployeeSchema = z.object({
  FirstName: z.string().min(1, 'First name is required'),
  MiddleName: z.string().optional(),
  LastName: z.string().min(1, 'Last name is required'),
  PrefferedName: z.string().optional(),
  EmailAddress: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email address'),
  // MobileNumber: z.string().min(1, 'Mobile number is required'),
  PhoneNumber: z
    .string()
    .optional()
    .superRefine((value, ctx) => {
      const error = validateAustralianMobile(value ?? '');
      if (error) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: error,
        });
      }
    }),

  MobileNumber: z
    .string()
    .optional()
    .superRefine((value, ctx) => {
      const error = validateAustralianMobile(value ?? '');
      if (error) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: error,
        });
      }
    }),

  DateOfBirth: z.string().optional(),
  EmployeeStartDate: z.string().optional(),
  PayrollCesDt: z.string().optional(),

  Gender: z.string().optional(),
  AddressLine1: z.string().min(1, 'Address line 1 is required'),
  AddressLine2: z.string().optional(),
  City: z.string().min(1, 'City is required'),
  State: z.string().min(1, 'State is required'),
  PostCode: z.string().min(1, 'Postcode is required'),
  TimeClockPasscode: z
    .string()
    .optional()
    .refine((value) => {
      if (!value || value.trim() === '') {
        return true;
      }

      const digitsOnly = value.replaceAll(/\D/g, '');
      return digitsOnly.length >= 4;
    }, 'Time clock passcode must be at least 4 digits'),
  PayrollId: z
    .string()
    .optional()
    .refine((value) => {
      if (!value || value.trim() === '') {
        return true;
      }

      return /^\d+$/.test(value);
    }, 'Payroll ID must contain only numbers'),
  IsDesktopLoginEnable: z.boolean(),
  Payroll: z.string().optional(),

  // Add other fields as needed
});
