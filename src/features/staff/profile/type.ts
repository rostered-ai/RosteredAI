export interface Contract {
  contractId: string;
  templateName: string;
  employmentTypes: string;
  departmentRoles: string;
  tags: string;
  effectiveDate: string; // Could also be Date if you prefer Date object
  areas: string; // If you need to split this string into an array of area IDs, change this to string[]
  description: string;
  effectiveFromDate: string; // Same as effectiveDate, could be Date
  ackRequired: boolean;
  documentContent: string;
  documentURL: string | null;
  isDocument: boolean;
  status: 'Pending' | 'Signed' | 'Completed'; // If there are other statuses, you can add them to the union type
  slug: string;
  templateId: number;
  submissionId: number;
  dateSent: string; // Could also be Date
  signDate: string | null; // Same as documentURL, it can be a string or null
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
