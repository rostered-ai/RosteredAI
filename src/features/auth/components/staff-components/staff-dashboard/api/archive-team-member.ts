import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const archiveStaff = ({ data }: any) => {
  return postData('staff', `/staff-bulk-archive`, data);
};

type StaffListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useArchiveStaff = ({ mutationConfig }: StaffListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: archiveStaff,
  });
};
