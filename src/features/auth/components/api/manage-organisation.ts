import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const getManageOrganisation = ({ data }: any) => {
  return postData('tenant', `/get-tenant-list`, data);
};

type ManageOrganisationListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useMangeOrganisation = ({
  mutationConfig,
}: ManageOrganisationListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: getManageOrganisation,
  });
};
