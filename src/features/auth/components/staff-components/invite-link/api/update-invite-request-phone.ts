import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { patchData } from '@/services/apiservices'; // Use PUT for updates

// API function to update a system message
export const updateInviteRequestPhone = ({ data }: { data: any }) => {
  return patchData('user', `/invite-request-phone`, data);
};

type UpdateInviteRequestPhoneOptions = {
  mutationConfig?: MutationConfig<any>;
};

// Hook to use the updateInviteRequestPhone API
export const useUpdateInviteRequestPhone = ({
  mutationConfig,
}: UpdateInviteRequestPhoneOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: updateInviteRequestPhone,
  });
};
