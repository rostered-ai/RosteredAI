import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const resetUserPassword = ({ data }: any) => {
  return postData('notification', `/forgot-password-email?EmailID=${data.email}&IsSetPassword=false`, data);
};

type UserResetPasswordOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useResetUserPassword = ({
  mutationConfig,
}: UserResetPasswordOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: resetUserPassword,
  });
};
