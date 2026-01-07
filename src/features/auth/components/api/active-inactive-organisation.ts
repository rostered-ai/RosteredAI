import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const activeInactiveOrganisation = ({ data }: any) => {
  return postData('tenant',`/update-tenant-status`, data);
};

type UserActiveInactiveOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useActiveInactiveOrganisation = ({
  mutationConfig,
}: UserActiveInactiveOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: activeInactiveOrganisation,
  });
};
