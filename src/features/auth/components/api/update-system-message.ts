import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { putData } from '@/services/apiservices'; 

export const updateSystemMessage = ({
  id,
  data,
}: {
  id: number;
  data: any;
}) => {
  return putData('notification', `/message`, data);
};

type UpdateSystemMessageOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useUpdateSystemMessage = ({
  mutationConfig,
}: UpdateSystemMessageOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: updateSystemMessage,
  });
};
