import { PublicClientApplication } from '@azure/msal-browser';
import { configureAuth } from 'react-query-auth';
import { Navigate, useLocation } from 'react-router-dom';
import { z } from 'zod';

import {
  AuthResponse,
  AuthResponseAI,
  Entity,
  User,
  UserAI,
} from '@/types/api';

import { api } from './api-client';
import { useSelector } from 'react-redux';
import { loginUserDetails } from '@/features/auth/authslice';
import { getFirstPermittedRoute } from '@/auth/getFirstPermittedRoute';
import { ROLES } from './authorization';
import { usePermissionContext } from '@/context/permission-context';

// api call definitions for auth (types, schemas, requests):
// these are not part of features as this is a module shared across features

export const getUser = async (): Promise<User> => {
  const response = await api.get('/auth/me');

  return response.data;
};

export const getUserAI = (): UserAI | null => {
  if (localStorage.getItem('user')) {
    const userStored = JSON.parse(localStorage.getItem('user') ?? '');
    if (userStored) return userStored;
    return null;
  }
  return null;
};

export const getAdminAI = (): UserAI | null => {
  const stored = localStorage.getItem('user');
  return stored ? JSON.parse(stored) : null;
};

export const getStaffAI = (): UserAI | null => {
  if (localStorage.getItem('user')) {
    const userStored = JSON.parse(localStorage.getItem('user') ?? '');
    if (userStored) return userStored;
    return null;
  }
  return null;
};

export const getUserOrStaffAI = (): UserAI | null => {
  const data = localStorage.getItem('user') ?? localStorage.getItem('employee');
  if (!data) return null;

  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

const logout = (): Promise<void> => {
  return api.post('/auth/logout');
};

export const loginInputSchema = z.object({
  email: z.string().min(1, 'Required').email('Invalid email'),
  password: z.string().min(5, 'Required'),
});

export type LoginInput = z.infer<typeof loginInputSchema>;
const loginWithEmailAndPassword = (data: LoginInput): Promise<AuthResponse> => {
  return api.post('/api/TenantLoginCredentials/login', data);
};

export type LoginInputAI = Entity<{
  email: string;
  password: string;
  id: string;
  createdAt: number;
}>;

export type SocialMediaLoginInput = Entity<{
  email: string;
  token: string;
}>;

export const loginWithEmailAndPasswordAI = async (
  data: LoginInput,
): Promise<AuthResponseAI | null> => {
  const response: AuthResponseAI = await api.post(
    '/api/TenantLoginCredentials/login',
    data,
  );
  if (response.data?.defaultRole.toLocaleUpperCase() === 'SYSADMIN') {
    localStorage.setItem('admin', JSON.stringify(response?.data));
    return response;
  } else if (response.data?.defaultRole.toLocaleUpperCase() === 'EMPLOYEE') {
    localStorage.setItem('employee', JSON.stringify(response?.data));
    return response;
  } else {
    localStorage.setItem('user', JSON.stringify(response?.data));
    return response;
  }
};

export const microsoftLoginAI = async (
  data: SocialMediaLoginInput,
): Promise<AuthResponseAI | null> => {
  const response: AuthResponseAI = await api.post(
    '/api/TenantLoginCredentials/social-login',
    data,
  );
  if (response.data?.defaultRole.toLocaleUpperCase() === 'SYSADMIN') {
    localStorage.setItem('admin', JSON.stringify(response?.data));
    return response;
  } else if (response.data?.defaultRole.toLocaleUpperCase() === 'EMPLOYEE') {
    localStorage.setItem('employee', JSON.stringify(response?.data));
    return response;
  } else {
    localStorage.setItem('user', JSON.stringify(response?.data));
    return response;
  }
};

export const registerInputSchema = z
  .object({
    email: z.string().min(1, 'Required'),
    firstName: z.string().min(1, 'Required'),
    lastName: z.string().min(1, 'Required'),
    password: z.string().min(1, 'Required'),
  })
  .and(
    z
      .object({
        teamId: z.string().min(1, 'Required'),
        teamName: z.null().default(null),
      })
      .or(
        z.object({
          teamName: z.string().min(1, 'Required'),
          teamId: z.null().default(null),
        }),
      ),
  );

export type RegisterInput = z.infer<typeof registerInputSchema>;

const registerWithEmailAndPassword = (
  data: RegisterInput,
): Promise<AuthResponse> => {
  return api.post('/auth/register', data);
};

const authConfig = {
  userFn: location.pathname.startsWith('/admin') ? getAdminAI : getUserAI,
  loginFn: async (data: LoginInput) => {
    const response = await loginWithEmailAndPassword(data);
    return response.user;
  },
  registerFn: async (data: RegisterInput) => {
    const response = await registerWithEmailAndPassword(data);
    return response.user;
  },
  logoutFn: logout,
};

export const { useUser, useLogin, useLogout, useRegister, AuthLoader } =
  configureAuth(authConfig);

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useSelector(loginUserDetails);
  const { activeRole } = usePermissionContext();
  const location = useLocation();

  // No user? Go to login
  if (!token?.accessToken) {
    return (
      <Navigate
        to={`/auth/login?redirectTo=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  }

  const permissions =
    token?.rolePermissions?.value?.rolePermission?.find(
      (r: any) => r.roleName?.toUpperCase() === activeRole?.toUpperCase(),
    )?.permissions ?? [];

  const firstAllowedRoute = getFirstPermittedRoute(permissions);

  // Auto-redirect only when user hits "/app"
  const isRootApp =
    location.pathname === '/app' || location.pathname === '/app/';

  if (isRootApp) {
    return <Navigate to={firstAllowedRoute} replace />;
  }

  return children;
};

export const AdminProtectedRoute = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const user: any = useSelector(loginUserDetails);

  const role =
    user?.rolePermissions?.value?.rolePermission?.[0]?.roleName?.toUpperCase();

  if (role !== ROLES.SYSADMIN) {
    return <Navigate to="/no-access" replace />;
  }

  return <>{children}</>;
  //const user = useUserget();
  // const admin = getAdminAI();
  // const location = useLocation();

  // console.log('AdminProtectedRoute admin', admin);

  // if (!admin) {
  //   return (
  //     <Navigate
  //       to={`/auth/login?redirectTo=${encodeURIComponent(location.pathname)}`}
  //       replace
  //     />
  //   );
  // }

  // return children;
};
export const StaffProtectedRoute = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  //const user = useUserget();
  const staff = getStaffAI();
  const location = useLocation();

  if (!staff) {
    return (
      <Navigate
        to={`/auth/login?redirectTo=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  }

  return children;
};
// msalConfig.ts

export const msalInstance = new PublicClientApplication({
  auth: {
    clientId: '52ce8f9b-7856-468d-a82a-25b55aca7078',
    redirectUri: globalThis.location.origin,
  },
});

interface NoAuthRouteProps {
  children: React.ReactNode;
  redirectTo?: string; // Optional: override default redirect
}

export const NoAuthRoute = ({
  children,
  redirectTo = '/app/dashboard',
}: NoAuthRouteProps) => {
  const user = getUserAI();
  const admin = getAdminAI();

  if (user || admin) {
    // Already logged in, redirect to dashboard
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};
