import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const addUpdateTag = ({ data }: any) => {
  return postData('tenant', `/update-tenant-tags`, data);
};

type AddUpdateTagListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useAddUpdateTag = ({
  mutationConfig,
}: AddUpdateTagListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: addUpdateTag,
  });
};
