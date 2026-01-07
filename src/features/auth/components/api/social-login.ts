import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const socialLogin = ({ data }: any) => {
  return postData('identity', `/api/TenantLoginCredentials/social-login`, data);
};

type UserResetPasswordOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useSocialLoginApi = ({
  mutationConfig,
}: UserResetPasswordOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: socialLogin,
  });
};
