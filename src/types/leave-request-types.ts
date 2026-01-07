export type LeaveRequest = {
  tblLeaveRequestId: any;
  tblStaffId: any;
  firstName: string;
  lastName: string;
  leaveDuration: string;
  leaveStartDate: string; // ISO date string
  leaveEndDate: string; // ISO date string
  leaveTotalHours: number;
  leaveHoursFrom: string;
  leaveHoursTo: string;
  leaveType: string;
  leaveReason: string;
  leaveStatus: string;
  attachment: string;
  createdDate: string; // ISO date string
  paidLength: number;
  areaLocation: string;
  tenantId: any;
};
export type leaveRequestBreakDown = {
  leaveDate: string; // ISO date string
  leaveTime: string; // e.g. "8"
  leaveHoursFrom: string; // HH:mm:ss
  leaveHoursTo: string; // HH:mm:ss
  area: string;
  use: string;
};
export interface LeaveRequestDetails {
  leaveStartDate: string; // ISO date string
  leaveEndDate: string; // ISO date string
  leaveType: string;
  leaveStatus: 'pending' | 'approved' | 'rejected' | string;
  leaveReason: string;
  attachments: string | null;
  leaveDuration: number | null;
  totalLeaveHours: number;
  totalLeaveBalance: number;
  totalLeaveBalanceAfter: number;
  staffDetails: {
    name: string;
    tenantName: string;
    locationName: string;
  };
  leaveRequestBreakDown: leaveRequestBreakDown[];
  createdDate: string; // ISO date string
}

export type LeaveRequestList = LeaveRequest[];
