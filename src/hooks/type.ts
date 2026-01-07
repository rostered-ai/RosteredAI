export interface Location {
  tenantLocationId: any;
  tenantId: any;
  lattitude: string;
  longitude: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string;
  postalCode: number;
  locationCapacity: number;
  status: number;
  createdBy: number;
  createdByName: string | null;
  createdDate: string;
  modifiedBy: number | null;
  modifiedByName: string | null;
  modifiedDate: string | null;
  locationName: string;
  industry: string;
  contactPersonFirstName: string | null;
  contactPersonLastName: string | null;
  contactPersonEmail: string;
  contactPersonPhone: string;
  shortCode: string;
  isDeleted: boolean;
  isArchived: boolean;
  areaNames: string | null;
  tagsWithColor: string | null;
  awardsApplicable: string | null;
  staffRatios: string | null;
  qualifications: string | null;
  userId: any;
  open?: boolean;
  areas?: any[];
}
export interface StaffOption {
  label: string;
  value: number;
}

export interface Area {
  addTagAndColors: string;
  permission: string;
  reqQualification: string;
  [key: string]: any;
}

export interface Staff {
  tblStaffId: any;
  firstName: string;
  lastName: string;
  emailAddress?: string;
  mobileNumber?: string;
  phoneNumber?: string;
  status?: string;
  [key: string]: any;
}

export interface StaffResponse {
  staffResponseListWithoutTotalCount: Staff[];
  totalCount?: number;
  [key: string]: any;
}
