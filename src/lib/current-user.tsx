import { useLocation } from 'react-router-dom';

import { getAdminAI, getUserAI } from './auth';

const userTypeMap = {
  '/admin': getAdminAI,
  // '/staff': getStaffAI,
} as const;

export const useCurrentUser = () => {
  const location = useLocation();

  const userType = Object.keys(userTypeMap).find((path) =>
    location.pathname.startsWith(path),
  ) as keyof typeof userTypeMap;

  return userType ? userTypeMap[userType]() : getUserAI();
};
