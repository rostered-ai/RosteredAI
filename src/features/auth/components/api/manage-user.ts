import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const getUserManage = ({ data }: any) => {
  return postData('user', `/get-sys-user`, data);
};

type ManageOrganisationListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useUserManage = ({
  mutationConfig,
}: ManageOrganisationListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: getUserManage,
  });
};
