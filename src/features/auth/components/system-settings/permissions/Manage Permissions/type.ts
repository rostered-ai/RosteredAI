import { LocationGroupRowItem } from '../../locationGroup/type';

export interface AssignedMemberListProps {
  open: boolean;
  onClose: () => void;
  roleId: string;
  userData: any[];
  loading: boolean;
}

interface EditProps {
  editFlow: boolean;
  editId: string | null;
}

interface EditLocationGroupProps {
  editFlow: boolean;
  editRowData: LocationGroupRowItem | null;
}

export interface ManagePermissionCreateAndUpdateProp {
  open: boolean;
  setOpen?: (value: boolean) => void;
  setEdit?: (value: EditProps) => void;
  edit?: EditProps;
  getPermissionListApiCall: () => void;
}

export interface LocationGroupCreateAndUpdateProp {
  open: boolean;
  setOpen: (value: boolean) => void;
  setEdit?: (value: EditLocationGroupProps) => void;
  edit?: EditLocationGroupProps;
  getLocationGroups: () => void;
}

export interface LocationFormData {
  groupName: string;
  description: string;
  selectedLocation: any[];
}

export type PermissionKey =
  | 'canManage'
  | 'canView'
  | 'canDelete'
  | 'canDisplay';

export type PermissionItem = {
  module: string;
  slug: string;
  canManage: boolean;
  canView: boolean;
  canDelete: boolean;
  canDisplay?: boolean;
  permissionId: string;
  tblModuleId: string;
  tooltip: string;
  children: PermissionChild[];
};

export type PermissionChild = {
  pageSection: string;
  slug: string;
  canManage: boolean;
  canView: boolean;
  canDelete: boolean;
  canDisplay?: boolean;
  permissionId: string;
  tblModuleId: string;
  tooltip: string;
};

export type RoleFormData = {
  role: string;
  description: string;
  permissions: PermissionItem[];
};

export interface SavePermissionResponse {
  data: string;
  message: string;
}

export interface AssignUserResponse {
  data?: {
    data?: AssignUserItem[];
    totalRecords?: number;
    page?: number;
    pageSize?: number;
  };
  message: string;
}

export interface AssignUserItem {
  tblUserId: string;
  fullName: string;
}

export interface DeletePermissionPayload {
  isDeleted: boolean;
  roleId: string;
  updatedBy: string;
}
