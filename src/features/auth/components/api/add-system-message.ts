import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const addSystemMessage = ({ data }: any) => {
  return postData('notification', `/message`, data); 
};

type AddSystemMessageOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useAddSystemMessage = ({
  mutationConfig,
}: AddSystemMessageOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: addSystemMessage,
  });
};
