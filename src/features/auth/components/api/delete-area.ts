import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postDataWithoutPayload } from '@/services/apiservices';

export const DeleteArea = ({ data }: any) => {
  return postDataWithoutPayload(
    'tenant',
    `/api/Tenant/delete-tenant-area?TenantAreaID=${data.TenantAreaID}`,
  );
};

type ManageOrganisationListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useDeleteArea = ({
  mutationConfig,
}: ManageOrganisationListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: DeleteArea,
  });
};
