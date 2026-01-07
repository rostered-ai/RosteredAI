export interface QualificationAdditionalField {
  tblQualificationAdditionalFieldId: string;
  label: string;
  fieldTypeId: string;
  fieldTypeName: string;
  fieldRequired: boolean;
  optionValue: string;
}

export interface QualificationDetails {
  tblQualificationId: string;
  qualificationName: string;
  registrationNumberLabel: string;
  issueDateRequired: number;
  issueDateLabel: string;
  expiryDateRequired: number;
  expiryDateLabel: string;
  attachmentRequired: boolean;
  additionalFields: QualificationAdditionalField[];
}

export interface NewQualificationProps {
  open: boolean;
  onClose: () => void;
}

export interface QualificationOption {
  label: string;
  value: string;
}

export interface QualificationAttachment {
  fileId: string;
  fileName: string;
  fileUrl: string;
}

export interface StaffQualificationType {
  tblQualificationId: string;
  tblStaffQualificationDetailsId: string;
  qualificationName: string;
  registrationNumber: string;
  issueDate: string; // ISO date string
  expiryDate: string; // ISO date string
  status: string;
  note: string;
  attachments: QualificationAttachment[];
  actionRequired: boolean;
}