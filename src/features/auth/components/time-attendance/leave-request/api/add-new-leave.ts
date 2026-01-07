import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postDataWithFormData, postDataWithFormDataStaff } from '@/services/apiservices';

export const addLeave = ({ data }: any) => {
  return postDataWithFormDataStaff(
    'staff',
    `/api/LeaveRequest/save-leave-request`,
    data,
    { 'Content-Type': 'multipart/form-data' },
  );
};

type AddLeaveOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useAddLeave = ({ mutationConfig }: AddLeaveOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: addLeave,
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
