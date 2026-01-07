export type DrawerState = {
  addDrawer: boolean;
  editDrawer: boolean;
  deleteDrawer: boolean;
  eventId: string | null;
};

export interface AddEventProps {
  openDrawer: boolean;
  setOpenDrawer: React.Dispatch<React.SetStateAction<DrawerState>>;
  eventId?: string | null;
  loadEventList?: () => Promise<void>;
  tenantLocationId: string;
}

export interface EventList {
  tblEventId: string;
  eventName: string;
  areaLocation: string[];
  startDate: string;
  endDate: string;
  locations: string[];
}

export interface GetEventListParams {
  tenantId?: string;
  tenantLocationId?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
  status?: string | null;
  searchTerm?: string;
}

export interface GetEventDetailsParams {
  eventId: string;
}

export interface EventAreaRequest {
  tblTenantAreaId: string;
  tblTenantLocationId: string;
  tblTenantId: string;
  createdBy: string;
}

export interface AddEventPayload {
  tblTenantId: string;
  tblEventName: string;
  startDate: string;
  endDate: string;
  discourageStaffForLeave: boolean;
  preventStaffForLeave: boolean;
  maximumNumberOfLeave: number | null;
  discourageStaffForUnavailability: boolean;
  preventStaffForUnavailability: boolean;
  maximumNumberOfUnavailability: number | null;
  createdBy: string;
  isDeleted: boolean;
  addUpdateEventAreaRequests: EventAreaRequest[];
}

export interface EventAreaResponse {
  tblEventAreaId: string;
  tblTenantAreaId: string;
  areaName: string;
  tblTenantLocationId: string;
  locationName: string;
}

export interface EventDetails {
  tblEventId: string;
  tblTenantId: string;
  tblEventName: string;
  startDate: string;
  endDate: string;
  discourageStaffForLeave: boolean;
  preventStaffForLeave: boolean;
  maximumNumberOfLeave: number;
  discourageStaffForUnavailability: boolean;
  preventStaffForUnavilability: boolean;
  maximumNumberOfUnavailability: number;
  eventAreaResponse: EventAreaResponse[];
  preventStaffAppliesToId: string | null;
}
