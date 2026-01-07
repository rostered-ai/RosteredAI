// redux

export interface InitialStateType {
  groupList: any[];
  loadingGrouplist: boolean;
  error: any;
  loadingSaveLocationGroup: boolean;
}

export interface LocationGroupListPayload {
  search: string;
  sortBy: string;
  order: 'asc' | 'desc';
  status: string | null;
  page: number;
  pageSize: number;
  tenantId: string;
  locationFilter: string;
  areaFilter: string;
}

export interface SaveLocationGroupApi {
  tblLocationGroupId?: string;
  tenantId: string;
  groupName: string;
  description: string;
  locationIds: string;
  createdBy: string;
  isGlobal: boolean;
  modifiedBy: string;
}

export interface LocationItem {
  locationId: string;
  locationName: string;
  areaId: string;
  areaName: string;
  staffCount: number;
}

export interface LocationGroupRowItem {
  groupId: string;
  groupName: string;
  description: string;
  locations: LocationItem[];
  staffCount: number;
}
