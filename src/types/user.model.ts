export type Permission = {
  moduleName: string;
  featureName: string;
  menuCode: string;
  isManage: boolean;
  isView: boolean;
  isDelete: boolean;
};

export type UserPermissionsValue = {
  tenantId: string;
  roles: string[];
  canonicalKey: string;
  fingerprint: string;
  permissions: Permission[];
};

export type UserPermissions = {
  perm: string;
  value: UserPermissionsValue;
};

export type UserRole =
  | 'ADMIN'
  | 'USER'
  | 'SYSADMIN'
  | 'TENANTADMIN'
  | 'EMPLOYEE';

export type User = {
  id: string;
  emailAddress: string;
  tenantId: string;
  firstName: string;
  lastName: string;
  defaultRole: UserRole | string;
  teamId?: any;
  staffId?: any;
  bio?: string;
  tenant?: string;
  loginToken?: string | null;
  accessToken?: string;
  refreshToken?: string;
  accessTokenExpiresAt?: string;
  refreshTokenExpiresAt?: string;
  userPermissions: UserPermissions;
};

export type UserResponse = {
  data: User;
  message: string;
};
