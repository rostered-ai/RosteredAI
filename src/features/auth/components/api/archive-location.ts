import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const archiveLocation = ({ data }: any) => {
  return postData(
    'tenant',
    `/Archive-tenant-location?TenantLocationID=${data.tenantLocationId}`,
    data,
  );
};

type UserDeleteOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useArchiveLocation = ({
  mutationConfig,
}: UserDeleteOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: archiveLocation,
  });
};
