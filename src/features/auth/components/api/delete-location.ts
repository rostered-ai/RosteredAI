import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

const deleteLocation = ({ data }: any) => {
  return postData('tenant', `/api/Tenant/delete-tenant-location`, data);
};

type UserDeleteOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useDeleteLocation = ({
  mutationConfig,
}: UserDeleteOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: deleteLocation,
  });
};
