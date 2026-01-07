interface QualificationStaffDetail {
  // Add properties based on your staff detail structure
  [key: string]: any;
}

// Individual qualification area detail
interface QualificationAreaDetail {
  // Add properties based on your area detail structure
  [key: string]: any;
}

// Individual industry
interface Industry {
  // Add properties based on your industry structure
  [key: string]: any;
}

// Individual qualification item
export interface QualificationType {
  tblQualificationId: string;
  qualificationName: string;
  qualificationType: "All Qualifications" | "No Qualifications" | string;
  defaultValidity: number;
  maximumHours: number;
  qualificationStaffDetails: QualificationStaffDetail[];
  qualificationAreaDetails: QualificationAreaDetail[];
  status: boolean;
  industries: Industry[];
  CreatedDate: string;
}