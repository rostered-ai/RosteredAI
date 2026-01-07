import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const addLocation = ({ data }: any) => {
  return postData('staff', `/staff-bulk-add-locations`, data);
};

type StaffListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useAddLocation = ({ mutationConfig }: StaffListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: addLocation,
  });
};
