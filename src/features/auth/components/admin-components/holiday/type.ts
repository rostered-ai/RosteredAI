export interface AdminHolidayListParams {
  search?: string;
  sortBy?: string;
  order?: string;
  page?: number;
  pageSize?: number;
  status?: string | null;
}

// Single holiday date item
export interface HolidayDate {
  tblHolidayDateId: string;
  holidayName: string;
  date: string; // ISO string
}

// Holiday list item
export interface Holidays {
  tblHolidayId: string;
  templateName: string | null;
  year: string | null;
  isActive: boolean;
  holidayDateLists: HolidayDate[];
  countryStateDetails: CountryStateDetails;
}

export interface CountryStateDetails {
  countryId: string;
  countryName: string;
  stateId: string;
  stateName: string;
}
// Final API response
export interface HolidayListResponse {
  data: {
    data: {
      totalPages: number;
      totalRecords: number;
      holidayListResponces: Holidays[];
    };
    message: string;
  };
}

export interface HolidayPanelProps {
  holidayId: string | null;
  open: boolean;
  onClose: (isReset: boolean) => void;
}

export interface HolidayListProps {
  open: boolean;
  onClose: () => void;
  holidayDetails: Holidays;
}
