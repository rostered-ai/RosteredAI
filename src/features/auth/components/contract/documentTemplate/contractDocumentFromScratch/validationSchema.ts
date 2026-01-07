import { z } from 'zod';
import Messages from '@/constants/messages';

const requiredString = (fieldName: string) =>
  z.string().min(1, { message: `${fieldName}` });

export const step1Schema = z.object({
  templateName: requiredString(Messages.CONTRACTS.templateName.required)
    .min(3, { message: Messages.CONTRACTS.templateName.min })
    .max(100, { message: Messages.CONTRACTS.templateName.max }),
  description: z.string().optional(),
  employmentTypes: requiredString(Messages.CONTRACTS.employmentType.required),
  departmentRoles: requiredString(Messages.CONTRACTS.departmentRole.required),
  tags: z
    .array(
      z.object({
        tag: z.string().min(1, Messages.CONTRACTS.tags.required),
        color: z.string().min(1, Messages.CONTRACTS.tag.required),
      }),
    )
    .min(1, { message: Messages.CONTRACTS.tag.min }),
  effectiveFromDate: z.union([z.date(), z.null()]).optional(),
  areas: z.array(z.string()).optional(),
  ackRequired: z.boolean().optional(),
  useCase: z
    .union([z.number(), z.string().length(0)])
    .transform((val) => (val === '' ? '' : Number(val)))
    .refine((val) => val !== '' && val >= 1, {
      message: Messages.CONTRACTS.useCase.required,
    }),
  isPdf: z.boolean().optional(),
  createdBy: z.string().optional(),
  status: z.string().optional(),
});

export const step2Schema = z.object({
  documentContent: z
    .string()
    .min(1, Messages.CONTRACTS.documentContent.required)
    .refine((val) => val.replaceAll(/<(.|\n)*?>/g, '').trim().length > 0, {
      message: Messages.CONTRACTS.documentContent.required,
    })
    .refine(
      (val) =>
        /<text-field/i.test(val) ||
        /<signature-field/i.test(val) ||
        /<date-field/i.test(val) ||
        /<checkbox-field/i.test(val),
      {
        message: 'Input field is required, please add at least one field.',
      },
    ),
});

export const step3Schema = z.object({
  File: z.any().optional(),
});

export const contractDocumentFormSchema = step1Schema
  .merge(step2Schema)
  .merge(step3Schema)
  .superRefine(async (data, ctx) => {
    if (!data.isPdf) return;

    const addIssue = (message: string) =>
      ctx.addIssue({ path: ['File'], message, code: z.ZodIssueCode.custom });

    if (!data.File) {
      addIssue('PDF file is required when uploading a PDF template.');
      return;
    }

    let file: File | undefined;

    if (data.File instanceof File) {
      file = data.File;
    } else if (Array.isArray(data.File) && data.File[0] instanceof File) {
      file = data.File[0];
    } else {
      file = undefined;
    }

    if (!file) return addIssue('Invalid file format.');
    if (file.type !== 'application/pdf') addIssue('File must be a PDF.');
    if (file.size > 15 * 1024 * 1024)
      addIssue('PDF file size must be less than 10MB.');

    try {
      const [header, endChunk] = await Promise.all([
        file.slice(0, 5).text(),
        file.slice(file.size - 20, file.size).text(),
      ]);

      if (!header.startsWith('%PDF-'))
        addIssue('PDF file may be corrupt or renamed.');
      if (!endChunk.includes('%%EOF'))
        addIssue('PDF file may be corrupt or renamed.');
    } catch {
      addIssue('PDF file may be corrupt or renamed.');
    }
  });

export const draftHtmlSchema = z.object({
  templateName: requiredString(Messages.CONTRACTS.templateName.required)
    .min(3, { message: Messages.CONTRACTS.templateName.min })
    .max(100, { message: Messages.CONTRACTS.templateName.max }),
  isPdf: z.boolean().optional(),
});

export const contractDocumentPDFFormSchema = draftHtmlSchema
  .merge(step3Schema)
  .superRefine(async (data, ctx) => {
    if (!data.isPdf) return;

    const addIssue = (message: string) =>
      ctx.addIssue({ path: ['File'], message, code: z.ZodIssueCode.custom });

    if (!data.File) {
      addIssue('PDF file is required when uploading a PDF template.');
      return;
    }

    let file: File | undefined;

    if (data.File instanceof File) {
      file = data.File;
    } else if (Array.isArray(data.File) && data.File[0] instanceof File) {
      file = data.File[0];
    } else {
      file = undefined;
    }

    if (!file) return addIssue('Invalid file format.');
    if (file.type !== 'application/pdf') addIssue('File must be a PDF.');
    if (file.size > 15 * 1024 * 1024)
      addIssue('PDF file size must be less than 10MB.');

    try {
      const [header, endChunk] = await Promise.all([
        file.slice(0, 5).text(),
        file.slice(file.size - 20, file.size).text(),
      ]);

      if (!header.startsWith('%PDF-'))
        addIssue('PDF file may be corrupt or renamed.');
      if (!endChunk.includes('%%EOF'))
        addIssue('PDF file may be corrupt or renamed.');
    } catch {
      addIssue('PDF file may be corrupt or renamed.');
    }
  });

export type ContractDocumentFormValues = z.infer<
  typeof contractDocumentFormSchema
>;
