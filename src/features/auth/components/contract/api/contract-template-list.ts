import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const getContractList = ({ data }: any) => {
  return postData(
    'staff',
    `/api/Contract/get-contract-communication-list`,
    data,
  );
};

type ManageOrganisationListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useContractList = ({
  mutationConfig,
}: ManageOrganisationListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: getContractList,
  });
};
