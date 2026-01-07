import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const deleteUser = ({ data }: any) => {
  return postData('user', `/delete-user`, data);
};

type UserDeleteOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useDeleteUser = ({ mutationConfig }: UserDeleteOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: deleteUser,
  });
};
