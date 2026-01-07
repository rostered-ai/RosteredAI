export const STAFF_TABS = {
  PERSONAL: 'Personal',
  BANK_DETAILS: 'Bank Details & Super Fund',
  PAY_CONDITIONS: 'Pay Conditions',
  TIME_AND_ATTENDANCE: 'Time & Attendance',
  LEAVE_AND_UNAVAILABILITY: 'Leave & Unavailability',
  HR: 'HR',
  EMPLOYEE_AUDIT_HISTORY: 'Employee Audit History',
} as const;

export type StaffTab = keyof typeof STAFF_TABS;
