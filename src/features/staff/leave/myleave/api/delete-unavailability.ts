import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const deleteUnavailability = ({ data }: any) => {
  return postData(
    'staff',
    `/api/StaffUnavailability/delete-staff-unavailability-request`,
    data,
  );
};

type UserActiveInactiveOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useDeleteUnavailibity = ({
  mutationConfig,
}: UserActiveInactiveOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: deleteUnavailability,
  });
};
