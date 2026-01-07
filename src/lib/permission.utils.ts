export type Permission = {
  moduleName: string;
  featureName: string;
  menuCode: string;
  isManage: boolean;
  isView: boolean;
  isDelete: boolean;
  isDisplay: boolean;
  menuOrder: number;
};

export type RolePermissionMap = Record<
  string,
  {
    isManage: boolean;
    isView: boolean;
    isDelete: boolean;
    isDisplay: boolean;
  }
>;

export const buildPermissionMap = (rolePermissions: any): RolePermissionMap => {
  const map: RolePermissionMap = {};

  rolePermissions?.value?.rolePermission?.forEach((role: any) => {
    role.permissions?.forEach((perm: Permission) => {
      map[perm.menuCode] = {
        isManage: perm.isManage,
        isView: perm.isView,
        isDelete: perm.isDelete,
        isDisplay: perm.isDisplay,
      };
    });
  });

  return map;
};
