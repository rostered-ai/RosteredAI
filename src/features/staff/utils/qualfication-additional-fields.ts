import { QualificationFormData } from '../../auth/components//staff-components/qualification/schemas/qualificationValidation';

export const extractAdditionalFields = (
  formData: QualificationFormData,
  qualificationId: string,
  staffId: string,
) => {
  const additionalDetailsJson = [];

  for (const key in formData) {
    if (key.startsWith('additionalField_')) {
      console.log('here');
      const tblQualificationAdditionalFieldId = key.replace(
        'additionalField_',
        '',
      );
      const value = (formData as any)[key];

      if (value) {
        additionalDetailsJson.push({
          TblStaffQualificationAdditionalFieldDetailsId:
            '00000000-0000-0000-0000-000000000000',
          TblStaffQualificationDetailsId:
            '00000000-0000-0000-0000-000000000000',

          TblQualificationAdditionalFieldId: tblQualificationAdditionalFieldId,
          Value: value as string,
          CreatedBy: staffId,
        });
      }
    }
  }

  return additionalDetailsJson;
};

export const buildFormPayload = (
  formData: QualificationFormData,
  qualificationName: string,
  staffId: string,
  staffUserId: string,
  staffFullName: string,
): FormData => {
  const finalPayload = new FormData();
  console.log(formData, 'ebu');
  const additionalDetailsJson = extractAdditionalFields(
    formData,
    formData.qualification,
    staffUserId,
  );
  console.log(additionalDetailsJson, 'additi');
  finalPayload.append(
    'TblStaffQualificationDetailsId',
    '00000000-0000-0000-0000-000000000000',
  );
  finalPayload.append('TblQualificationId', formData.qualification);
  finalPayload.append('TblStaffId', staffId);
  finalPayload.append('RequesterById', staffUserId);
  finalPayload.append('QualificationName', qualificationName);
  finalPayload.append('StaffName', staffFullName);
  finalPayload.append('IssueDate', formData.issueDate || '');
  finalPayload.append('ExpiryDate', formData.expiryDate || '');
  finalPayload.append('Note', formData.note || '');
  finalPayload.append('CreatedBy', staffUserId);
  finalPayload.append('RegistrationNumber', formData.registeredNumber || '');
  finalPayload.append('Status', 'Requested');
  finalPayload.append(
    'AdditionalDetailsJson',
    JSON.stringify(additionalDetailsJson),
  );
  finalPayload.append(
    'AddUpdateStaffQualificaitonAdditionalDetails',
    JSON.stringify(additionalDetailsJson),
  );

  (formData.uploadedFiles || []).forEach((file: any) => {
    finalPayload.append('NewAttachments', file);
  });

  return finalPayload;
};

export const getAdditionalFieldDefaults = (additionalFields: any[] = []) => {
  const defaults: Record<string, any> = {};

  additionalFields?.forEach((field: any) => {
    const fieldKey = `additionalField_${field.tblQualificationAdditionalFieldId}`;
    defaults[fieldKey] = field.fieldTypeName === 'Checkbox' ? false : '';
  });

  return defaults;
};
