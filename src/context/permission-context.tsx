import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

type Permission = {
  menuCode: string;
  isView: boolean;
  isManage: boolean;
  isDelete: boolean;
  isDisplay: boolean;
  menuOrder?: number;
};

type RolePermission = {
  roleName: string;
  roleId: string;
  permissions: Permission[];
};

export type PermissionAction = 'view' | 'manage' | 'delete' | 'display' | 'any';

type PermissionContextType = {
  roles: RolePermission[];
  activeRole: string | null;
  activeRoleLabel: string | null;
  setActiveRole: (role: string) => void;
  permissionMap: Record<string, Permission>;
  hasPermission: (menuCode?: string, action?: PermissionAction) => boolean;
  ready: boolean;
};

const PermissionContext = createContext<PermissionContextType | null>(null);

export const PermissionProvider = ({
  auth,
  children,
}: {
  auth: any;
  children: React.ReactNode;
}) => {
  const [roles, setRoles] = useState<RolePermission[]>([]);
  const [activeRole, setActiveRole] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // 🔥 RESET PERMISSIONS ON LOGIN / AUTH CHANGE
  useEffect(() => {
    const roleList: RolePermission[] =
      auth?.rolePermissions?.value?.rolePermission ?? [];

    setRoles(roleList);

    if (roleList.length > 0) {
      setActiveRole(roleList[0].roleName.toUpperCase());
    } else {
      setActiveRole(null);
    }

    setReady(true);
  }, [auth?.rolePermissions]);

  const formatRoleLabel = (roleName: string) => {
    // If it's fully uppercase like HR, SYSADMIN, keep it
    if (roleName === roleName.toUpperCase()) {
      return roleName;
    }

    // Convert CamelCase → "Tenant Admin"
    return roleName.replace(/([a-z])([A-Z])/g, '$1 $2');
  };

  const activeRoleLabel = useMemo(() => {
    if (!activeRole) return null;

    const role = roles.find((r) => r.roleName.toUpperCase() === activeRole);

    if (!role) return activeRole;

    return formatRoleLabel(role.roleName);
  }, [roles, activeRole]);

  // ✅ Build permission map from ACTIVE role
  const permissionMap = useMemo(() => {
    if (!activeRole) return {};

    const role = roles.find((r) => r.roleName.toUpperCase() === activeRole);

    if (!role) return {};

    return role.permissions.reduce(
      (acc, p) => {
        acc[p.menuCode] = p;
        return acc;
      },
      {} as Record<string, Permission>,
    );
  }, [roles, activeRole]);

  const hasPermission = useCallback(
    (menuCode?: string, action: PermissionAction = 'any') => {
      if (!menuCode) return true;

      const perm = permissionMap[menuCode];
      if (!perm) return false;

      if (action === 'any') {
        return perm.isView || perm.isManage || perm.isDelete || perm.isDisplay;
      }

      return (
        perm[
          `is${action[0].toUpperCase()}${action.slice(1)}` as keyof Permission
        ] === true
      );
    },
    [permissionMap],
  );

  const contextValue = useMemo(
    () => ({
      roles,
      activeRole,
      activeRoleLabel,
      setActiveRole: (role: string) => setActiveRole(role.toUpperCase()),
      permissionMap,
      hasPermission,
      ready,
    }),
    [roles, activeRole, activeRoleLabel, permissionMap, hasPermission, ready],
  );

  return (
    <PermissionContext.Provider value={contextValue}>
      {children}
    </PermissionContext.Provider>
  );
};

export const usePermissionContext = () => {
  const ctx = useContext(PermissionContext);
  if (!ctx) {
    throw new Error('PermissionProvider is missing');
  }
  return ctx;
};
