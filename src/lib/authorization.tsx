import * as React from 'react';
import { useLocation } from 'react-router-dom';

import { Comment, User } from '@/types/api';

import { getAdminAI, getStaffAI, getUserAI } from './auth';

export enum ROLES {
  TENANTADMIN = 'TENANTADMIN',
  USER = 'USER',
  ADMIN = 'ADMIN',
  // SYSADMIN = 'SYSTEM ADMIN',
  SYSADMIN = 'SYSADMIN',
  EMPLOYEE = 'EMPLOYEE',
  STAFF = 'STAFF',
}

type RoleTypes = keyof typeof ROLES;

export const POLICIES = {
  'comment:delete': (user: User, comment: Comment) => {
    if (user?.defaultRole === 'TENANTADMIN') {
      return true;
    }

    if (user?.defaultRole === 'USER' && comment.author?.id === user.id) {
      return true;
    }

    return false;
  },
};

// export const useAuthorization = () => {
//   const location = useLocation();
//   const user = location.pathname.startsWith('/admin')
//     ? getAdminAI()
//     : location.pathname.startsWith('/staff')
//       ? getStaffAI()
//       : getUserAI();
//   if (!user) {
//     throw new Error('User does not exist!');
//   }

//   const checkAccess = React.useCallback(
//     ({ allowedRoles }: { allowedRoles: RoleTypes[] }) => {
//       if (allowedRoles && allowedRoles.length > 0 && user) {
//         const role = user?.defaultRole;
//         return allowedRoles?.includes(role?.toUpperCase() as RoleTypes);
//       }

//       return true;
//     },
//     [user],
//   );

//   return { checkAccess, role: user.defaultRole };
// };

export const useAuthorization = () => {
  const user = getUserAI(); // ✅ always same source

  if (!user) {
    throw new Error('User does not exist!');
  }

  const role = (user as any)?.userPermissions?.value?.roles?.[0]?.toUpperCase();

  const checkAccess = React.useCallback(
    ({ allowedRoles }: { allowedRoles: RoleTypes[] }) => {
      // 🔥 SysAdmin = full access
      if (role === 'SYSADMIN') return true;

      if (allowedRoles && allowedRoles.length > 0) {
        return allowedRoles.includes(role as RoleTypes);
      }

      return true;
    },
    [role],
  );

  return { checkAccess, role };
};

type AuthorizationProps = {
  forbiddenFallback?: React.ReactNode;
  children: React.ReactNode;
} & (
  | {
      allowedRoles: RoleTypes[];
      policyCheck?: never;
    }
  | {
      allowedRoles?: never;
      policyCheck: boolean;
    }
);

export const Authorization = ({
  policyCheck,
  allowedRoles,
  forbiddenFallback = null,
  children,
}: AuthorizationProps) => {
  const { checkAccess } = useAuthorization();

  let canAccess = false;

  if (allowedRoles) {
    canAccess = checkAccess({ allowedRoles });
  }

  if (typeof policyCheck !== 'undefined') {
    canAccess = policyCheck;
  }

  return <>{canAccess ? children : forbiddenFallback}</>;
};
