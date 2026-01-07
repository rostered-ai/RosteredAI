import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const deleteManageOrganisation = ({ data }: any) => {
  return postData('tenant', `/delete-tenant`, data);
};

type ManageOrganisationListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useDeleteMangeOrganisation = ({
  mutationConfig,
}: ManageOrganisationListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: deleteManageOrganisation,
  });
};
