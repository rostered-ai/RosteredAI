import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { patchData } from '@/services/apiservices'; // Use PUT for updates

// API function to update a system message
export const updateInviteRequestAccess = ({ data }: { data: any }) => {
  return patchData('user', `/invite-request-access`, data);
};

type UpdateInviteRequestAccessOptions = {
  mutationConfig?: MutationConfig<any>;
};

// Hook to use the updateInviteRequestAccess API
export const useUpdateInviteRequestAccess = ({
  mutationConfig,
}: UpdateInviteRequestAccessOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: updateInviteRequestAccess,
  });
};
