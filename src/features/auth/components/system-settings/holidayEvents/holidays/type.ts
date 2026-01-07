export type DrawerState = {
  addDrawer: boolean;
  editDrawer: boolean;
  deleteDrawer: boolean;
  eventId: string | null;
};

export interface GetHolidayListParams {
  search: string;
  sortBy: string;
  order: 'asc' | 'desc';
  status: string | null;
  page: number;
  pageSize: number;
  tenantId?: string;
  locationId?: string;
}

// Area (currently null in response, kept for future-proofing)
export interface Area {
  areaId: string;
  areaName: string;
}

// Location inside a holiday
export interface HolidayLocation {
  locationId: string;
  locationName: string;
  locationColor: string | null;
  areaList: Area[] | null;
}

// Single tenant holiday item
export interface Holiday {
  tenantHolidayId: string;
  holidayname: string;
  date: string; // ISO date string
  isAdminHoliday: boolean;
  locations: HolidayLocation[];
}

// Data wrapper
export interface HolidayListData {
  totalRecords: number;
  totalPages: number;
  holidayList: Holiday[];
}

// API response
export interface HolidayListResponse {
  data: HolidayListData;
  message: string;
}

export interface HolidayPanelProps {
  holidayId: string | null;
  tenantLocationId: string;
  open: boolean;
  onClose: (isReset?: boolean) => void;
}

export interface AdminHolidayTemplateTenent {
  tblHolidayDateId: string;
  date: string;
  holidayName: string;
}
export type ExtraHolidayRow = {
  holidayName?: string;
  date?: string;
};
