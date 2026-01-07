export interface PermissionItem {
  tblPermissionId: string;
  tblModuleId: string;
  canManage: boolean;
  canView: boolean;
  canDelete: boolean;
}

export interface RolePermissionPayload {
  roleId: string;
  name: string;
  description: string;
  isDefault: boolean;
  tblTenantId: string;
  permissions: PermissionItem[];
  createdBy: string;
  createdDate: string;
  modifiedBy: string;
  modifiedDate: string;
}

export interface PermissionState {
  data: any[];
  loadingPermission: boolean;
  loadingpermissionRole: boolean;
  loadingsave: boolean;
  loadingDelete: boolean;
  error: string | null;
  permissionRoles: any[];
  assignedUser: any;
  loadingAssignedUser: boolean;
}

export interface assignedUserRolesPayload {
  roleId: string;
  page: number;
  pageSize: number;
}

export interface PermissionRolesPayload {
  search: string;
  sortBy: string;
  order: string;
  status: string | null;
  page: number;
  pageSize: number;
  tenantId: string | null;
}

export interface PAYLOADDelete {
  roleId: string;
  updatedBy: string;
  isDeleted: boolean;
}
