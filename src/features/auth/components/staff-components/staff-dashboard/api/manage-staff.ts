import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const getStaff = ({ data }: any) => {
  return postData('staff', `/api/staff`, data);
};

type StaffListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useGetStaff = ({ mutationConfig }: StaffListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: getStaff,
  });
};
