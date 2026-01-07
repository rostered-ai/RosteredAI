export interface Contract {
  contractId: string;
  templateName: string;
  employmentTypes: string;
  departmentRoles: string;
  tags: string;
  effectiveDate: string;
  areas: string;
  description: string;
  effectiveFromDate: string;
  ackRequired: boolean;
  documentContent: string;
  documentURL: string | null;
  isDocument: boolean;
  status: 'Pending' | 'Signed' | 'Completed';
  slug: string;
  templateId: number;
  submissionId: number;
  dateSent: string;
  signDate: string | null;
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
  issueDate: string;
  expiryDate: string;
  status: string;
  note: string;
  attachments: QualificationAttachment[];
  actionRequired: boolean;
}

export interface StaffDetails {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postCode?: string;
  country?: string;
  dateOfBirth?: string;
  emailAddress?: string;
  mobileNumber?: string;
  phoneNumber?: string;
  tfnNumber?: string;
  hiredOn?: string;
  employmentType?: string;
}

export interface StaffData {
  fullLegalName: string;
  address: string;
  dob?: string;
  email: string;
  phone: string;
  tfnNumber?: string;
  employmentStart?: string;
  employmentType?: string;
}

export interface InfoBoxProps {
  title?: string;
  subtitle?: string;
  buttonLabel: string;
  className?: string;
  onClick?: () => void;
  isLoading?: boolean;
}

export interface DetailRow {
  label: string;
  value: string | number | null | undefined;
}

export interface DetailSectionProps {
  title: string;
  rows: DetailRow[];
  onEdit?: () => void;
  isLoading?: boolean;
}
