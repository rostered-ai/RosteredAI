export type FileItem = {
  id: string;
  fileName: string;
  blobUrl: string;
  fileSize: string;
  createdAt: string;
};

export type StaffUnavailability = {
  staffUnavailabilityId: number;
  tenantId: number;
  staffId: number;
  firstName: string;
  lastName: string;
  startDate: string;
  endDate: string;
  isFullDay: boolean;
  startTime: string;
  endTime: string;
  isRepeatsWeekly: boolean;
  repeatDays: string;
  reason: string;
  attachmentPath: string;
  status: string;
  createdBy: number;
  createdDate: string;
  modifiedBy: number;
  isOngoing: boolean;
  modifiedDate: string;
  isDeleted: boolean;
  files: FileItem[];
};

export type StaffUnavailabilityList = StaffUnavailability[];

export type Calendarevents = {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  isDiscouraged: boolean;
};
