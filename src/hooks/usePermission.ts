import { loginUserDetails } from '@/features/auth/authslice';
import { useSelector } from 'react-redux';

export const usePermission = (featureName: string) => {
  const permissions = useSelector(loginUserDetails);

  const feature = permissions?.userPermissions?.value?.permissions?.find(
    (p: any) => p.featureName === featureName,
  );

  return feature || null;
};
