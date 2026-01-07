import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

// API function to add a location
export const addLocation = ({ data }: any) => {
  return postData('staff', `/location-accept`, data); // Updated endpoint to `add-location`
};

type AddLocationOptions = {
  mutationConfig?: MutationConfig<any>;
};

// Hook to use the addLocation API
export const useAddLocation = ({ mutationConfig }: AddLocationOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: addLocation, // Updated mutation function to `addLocation`
  });
};
