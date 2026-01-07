import { Navigate } from 'react-router-dom';
import { ROLES } from '@/lib/authorization';
import { usePermissionContext } from '@/context/permission-context';

type RequirePermissionProps = {
  menuCode: string | string[];
  children: React.ReactNode;
};

// export function RequirePermission({
//   menuCode,
//   children,
// }: Readonly<RequirePermissionProps>) {
//   const { activeRole, hasPermission, ready } = usePermissionContext();

//   if (!ready) return null;

//   // 🔥 SysAdmin bypass (ALWAYS)
//   if (activeRole?.toUpperCase() === ROLES.SYSADMIN) {
//     return <>{children}</>;
//   }

//   const codes = Array.isArray(menuCode) ? menuCode : [menuCode];

//   const allowed = codes.some((code) => hasPermission(code, 'any'));

//   if (!allowed) {
//     return <Navigate to="/no-access" replace />;
//   }

//   return <>{children}</>;
// }

export function RequirePermission({
  menuCode,
  children,
}: RequirePermissionProps) {
  const { activeRole, hasPermission, ready } = usePermissionContext();

  // 🚫 Do NOTHING until permissions are fully loaded
  if (!ready || !activeRole) {
    return null; // or <FullPageLoader />
  }

  if (activeRole.toUpperCase() === ROLES.SYSADMIN) {
    return <>{children}</>;
  }

  const codes = Array.isArray(menuCode) ? menuCode : [menuCode];
  const allowed = codes.some((code) => hasPermission(code, 'any'));

  if (!allowed) {
    return <Navigate to="/no-access" replace />;
  }

  return <>{children}</>;
}
