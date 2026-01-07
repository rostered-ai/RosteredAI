import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const activeInactiveUser = ({ data }: any) => {
  return postData('user',`/update-user-status`, data);
};

type UserActiveInactiveOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useActiveInactiveUser = ({
  mutationConfig,
}: UserActiveInactiveOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: activeInactiveUser,
  });
};
