import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const getLeaveHistory = ({ data }: any) => {
  return postData(
    'staff',
    `/api/LeaveRequest/leave-request-history-list`,
    data,
  );
};

type ManageOrganisationListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useGetLeaveHistory = ({
  mutationConfig,
}: ManageOrganisationListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: getLeaveHistory,
  });
};
