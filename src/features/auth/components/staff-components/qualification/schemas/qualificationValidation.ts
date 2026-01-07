import { z } from 'zod';
import { QualificationDetails } from '../types/qualification.type';

export const createQualificationSchema = (
  qualificationDetails: QualificationDetails | null,
) => {
  let schemaFields: Record<string, z.ZodTypeAny> = {
    qualification: z.string().min(1, 'Select Qualification Is Required'),
    note: z.string().optional(),
    registeredNumber: z.string().optional(),
  };

  if (qualificationDetails) {
    // Issue Date - dynamic requirement
    schemaFields.issueDate =
      qualificationDetails.issueDateRequired === 1
        ? z
            .string()
            .min(1, `${qualificationDetails.issueDateLabel} is required`)
        : z.string().optional();

    // Expiry Date - dynamic requirement
    schemaFields.expiryDate =
      qualificationDetails.expiryDateRequired === 1
        ? z
            .string()
            .min(1, `${qualificationDetails.expiryDateLabel} is required`)
        : z.string().optional();

    // Attachment requirement
    schemaFields.uploadedFiles = qualificationDetails.attachmentRequired
      ? z.array(z.any()).min(1, 'At least one file is required')
      : z.array(z.any()).optional();

    // Additional Fields - dynamic validation
    qualificationDetails.additionalFields?.forEach((field) => {
      const fieldKey = `additionalField_${field.tblQualificationAdditionalFieldId}`;

      if (field.fieldTypeName === 'Checkbox') {
        // Handle checkbox - required checkboxes must be true
        if (field.fieldRequired) {
          schemaFields[fieldKey] = z.boolean().refine((val) => val === true, {
            message: `${field.label} is required`,
          });
        } else {
          schemaFields[fieldKey] = z.boolean().optional();
        }
      } else if (field.fieldTypeName === 'Radio Button') {
        // Handle radio button - string value
        if (field.fieldRequired) {
          schemaFields[fieldKey] = z
            .string({ required_error: `${field.label} is required` })
            .min(1, `${field.label} is required`);
        } else {
          schemaFields[fieldKey] = z.string().optional();
        }
      } else if (field.fieldRequired) {
        // For required fields (Text, Dropdown, Date)
        schemaFields[fieldKey] = z
          .string({ required_error: `${field.label} is required` })
          .min(1, `${field.label} is required`);
      } else {
        // Handle optional text, dropdown, and date fields
        schemaFields[fieldKey] = z.string().optional();
      }
    });
  } else {
    schemaFields.uploadedFiles = z.array(z.any()).optional();
    schemaFields.issueDate = z.string().optional();
    schemaFields.expiryDate = z.string().optional();
  }

  return z.object(schemaFields);
};

export type QualificationFormData = z.infer<
  ReturnType<typeof createQualificationSchema>
>;
