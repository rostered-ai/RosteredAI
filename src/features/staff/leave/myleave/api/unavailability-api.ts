import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const getUnavailability = ({ data }: any) => {
  return postData(
    'staff',
    `/api/StaffUnavailability/get-staff-unavailability-list-for-employee`,
    data,
  );
};

type ManageOrganisationListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useGetUnavailabilityById = ({
  mutationConfig,
}: ManageOrganisationListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: getUnavailability,
  });
};
