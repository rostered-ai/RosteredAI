export interface OnboardingSentToStaffPayload {
  tenantID: string;
  page: number;
  pageSize: number;
  sortBy: string;
  sortDirection: string;
  search: string;
  type: string;
  statusIds: string;
  userId?: string;
}

export interface OnboardingSentToStaffItem {
  id: string;
  contractID: string;
  sentToID: string;
  contractName: string;
  type: string;
  sentTo: string;
  sentDate: string;
  status: {
    statusName: string;
    statusId: string;
  };
  actionDate: string;
}

export interface OnboardingSentToStaffInnerData {
  data: OnboardingSentToStaffItem[];
  totalRecords: number;
  totalPages: number;
}

export interface OnboardingSentToStaffResponse {
  data: {
    data: OnboardingSentToStaffInnerData;
    message: string;
  };
}

export interface NewEmployeePayload {
  search: string;
  sortBy: string;
  order: string;
  status: string | null;
  page: number;
  pageSize: number;
  tenantId: string;
}

export interface EmployeesData {
  invitationStatus: number;
  tblUserId: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  status: number;
  defaultRole: string;
}

export interface EmployeesDataInnerData {
  employees: EmployeesData[];
  totalRecords: number;
  totalPages: number;
}

export interface EmployeesResponse {
  data: {
    data: EmployeesDataInnerData;
    message: string;
  };
}
