import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const getMergeStaffToUser = ({ data }: any) => {
  return postData('staff', `/merge-staff-to-user`, data);
};

type MergeStaffToUserListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useMergeStaffToUser = ({
  mutationConfig,
}: MergeStaffToUserListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: getMergeStaffToUser,
  });
};
