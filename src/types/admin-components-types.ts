export type TenantDomain = {
  tenantDomainId: any;
  tenantId: any;
  googleAuthKey: string | null;
  microsoftSecretKey: string | null;
  domainName: string | null;
  apikey: string | null;
  status: number | null;
  createdBy: number;
  createdByName: string | null;
  createDate: string;
  modifiedBy: number | null;
  modifiedByName: string | null;
  modifiedDate: string | null;
};
export type Tenant = {
  tenantId: any;
  tblUserId: any;
  tblStaffId: any; // unique
  tenantName: string;
  profileImage: string;
  emailAddress: string;
  contactPersonName: string;
  contactPersonEmail: string;
  contactPersonMobile: string | null;
  notes: string | null;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string | null;
  contactPersonLastName: string;
  phoneNumber: string;
  logo: string | null;
  postalCode: string;
  status: number;
  createdBy: number;
  createdByName: string | null;
  createdDate: string;
  modifiedBy: number;
  modifiedDate: string;
  modifiedByName: string | null;
  isDeleted: boolean;
  locationCount: number;
  addTagAndColors: string | null;
  tenantAreas: any[];
  tenantDomain: TenantDomain;
  tenantLocations: any[];
};
export type Tenants = Tenant[];

// Type for a single user object
export type AdminUser = {
  tblUserId: any;
  firstName: string;
  lastName: string;
  emailAddress: string;
  tblTenantId: any;
  status: number;
  createdBy: number;
  createdDate: string;
  modifiedBy: number | null;
  modifiedDate: string | null;
  loginToken: string | null;
  loginType: string;
  password: string;
  defaultRole: string;
  isDeleted: boolean;
  lastLogin: string;
};

// Type for an array of user objects
export type AdminUsers = AdminUser[];

export interface SystemMessage {
  selectedMessage: any;
  id: any;
  messageType: MessageType;
  title: string;
  content: string;
  status: MessageStatus;
  startTime?: Date | null;
  expireTime?: Date | null;
  createdBy: number;
  creatorFirstName: string | null;
  creatorLastName: string | null;
  createdByNavigation?: AdminUser | null;
  createdDate: Date;
  modifiedBy?: number | null;
  modifiedDate?: Date | null;
  modifiedByNavigation?: AdminUser | null;
  isDeleted: boolean;
}

export type MessageType =
  | 'Maintenance'
  | 'Announcement'
  | 'Critical/Error'
  | 'Information'
  | string;

export type MessageStatus = 'Active' | 'Inactive' | 'Scheduled';


export type StaffType = {
  tblStaffId: any;
  tblUserId: any;
  tblTenantId: any;
  tblStaffCategoryId: any;
  hiredOn: string | null;
  terminatedOn: string | null;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string;
  postCode: string;
  status: string | null;
  createdBy: string | null;
  createdDate: string;
  modifiedBy: string | null;
  modifiedDate: string;
  firstName: string;
  middleName: string;
  lastName: string;
  prefferedName: string;
  emailAddress: string;
  mobileNumber: string;
  phoneNumber: string;
  dateOfBirth: string | null;
  areas: any; // Replace 'any' with a specific type if known (e.g., string[], object[], etc.)
  defaultArea: any; // Replace if specific structure is known
  locationName: string;
  contracts: any; // Replace with appropriate type
  document: any; // Replace with appropriate type
  additionalDoc: any; // Replace with appropriate type
  comment: string | null;
  gender: string | null;
  payrollCesDt: string | null;
  profilePic: string | null;
  timeClockPasscode: string;
  payrollId: any;
  regType: string;
  isDesktopLoginEnable: boolean | null;
  permissionLevel: string;
  tblStaffPayRateId: any;
  tblPayRollId: any;
  passCode: string;
  position: string;
  tags: string;
  qualification: string;
  lastLogin: string;
  payRate: string;
  userInvitedOrNot: boolean;
  invitationStatus: number;
  locationWithArea: string;
};
