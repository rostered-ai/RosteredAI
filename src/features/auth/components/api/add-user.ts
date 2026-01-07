import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const addUser = ({ data }: any) => {
  return postData('user', `/add-user`, data);
};

type AddUserListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useAddUser = ({ mutationConfig }: AddUserListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: addUser,
  });
};
