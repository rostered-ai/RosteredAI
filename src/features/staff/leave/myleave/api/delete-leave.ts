import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const deleteLeave = ({ data }: any) => {
  return postData('staff', `/api/LeaveRequest/delete-leave-request`, data);
};

type UserActiveInactiveOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useDeleteLeave = ({
  mutationConfig,
}: UserActiveInactiveOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: deleteLeave,
  });
};
