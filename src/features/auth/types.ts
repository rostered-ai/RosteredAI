export interface LoginPayload {
  email: string;
  password: string;
}
export interface Permission {
  moduleName: string;
  featureName: string;
  menuCode: string;
  isManage: boolean;
  isView: boolean;
  isDelete: boolean;
  isDisplay: boolean;
  menuOrder: number;
}

export interface RolePermission {
  roleId: string;
  roleName: string;
  permissions: Permission[];
}
// rolePermissions.value
export interface RolePermissionValue {
  tenantId: string;
  canonicalKey: string;
  fingerprint: string;
  rolePermission: RolePermission[];
}

export interface RolePermissionsWrapper {
  perm: string;
  value: RolePermissionValue;
}

export interface UserData {
  id: string;
  emailAddress: string;
  tenantId: string;
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
  firstName: string;
  lastName: string;
  staffId: string | null;
  rolePermissions: RolePermissionsWrapper;
}

export interface LoginFulfilledPayload {
  data: UserData;
  message: string;
}

export interface LoginResponse {
  data: UserData;
  message: string;
}

export interface AuthState {
  user: UserData | null;
  loading: boolean;
  error: string | null;
}
