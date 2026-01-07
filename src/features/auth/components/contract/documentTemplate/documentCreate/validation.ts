import Messages from '@/constants/messages';
import { z } from 'zod';

const requiredString = (fieldName: string) =>
  z.string().min(1, { message: `${fieldName}` });

const allowedMimeTypes = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
]);

export const documentPanelSchema = (editFlow?: boolean) =>
  z
    .object({
      documentName: requiredString(Messages.DOCUMENT.documentName.required)
        .min(3, { message: Messages.DOCUMENT.documentName.min })
        .max(100, { message: Messages.DOCUMENT.documentName.max }),
      areas: z.any().optional(),
      isPdf: z.boolean().optional(),
      File: z.any().optional(),
      CreatedBy: z.string().uuid().optional(),
      TblTenantId: z.string().uuid().optional(),
      IsDocument: z.boolean().optional(),
      status: z.string().optional(),
    })
    .superRefine(async (data, ctx) => {
      if (editFlow) return;

      const addIssue = (message: string) =>
        ctx.addIssue({ path: ['File'], message, code: z.ZodIssueCode.custom });

      if (!data.File) {
        addIssue('Please upload a file in PDF, JPG, or PNG format');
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
      if (!allowedMimeTypes.has(file.type)) {
        ctx.addIssue({
          path: ['File'],
          message: 'File must be a PDF, JPEG, or PNG.',
          code: z.ZodIssueCode.custom,
        });
      }
      if (file.size > 15 * 1024 * 1024)
        addIssue('File size must be less than 10MB.');
      if (file.type === 'application/pdf') {
        try {
          const [header, endChunk] = await Promise.all([
            file.slice(0, 5).text(),
            file.slice(file.size - 20, file.size).text(),
          ]);

          if (!header.startsWith('%PDF-'))
            addIssue('File may be corrupt or renamed.');
          if (!endChunk.includes('%%EOF'))
            addIssue('File may be corrupt or renamed.');
        } catch {
          addIssue('File may be corrupt or renamed.');
        }
      }
    });

export type DocumentFormPanelValues = z.infer<
  ReturnType<typeof documentPanelSchema>
>;
