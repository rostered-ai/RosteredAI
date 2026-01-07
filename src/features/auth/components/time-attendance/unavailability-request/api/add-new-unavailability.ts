import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import {
  postDataWithFormData,
  postDataWithFormDataStaff,
} from '@/services/apiservices';

// Function to call the API to add a new unavailability
export const addUnavailability = async ({ data }: any) => {
  try {
    const response: any = await postDataWithFormDataStaff(
      'staff',
      `/api/StaffUnavailability/save-staff-unavailability`,
      data,
      { 'Content-Type': 'multipart/form-data' },
    );


    // Check for -1 condition and throw error
    if (response === '-1' || response === -1 || String(response) === '-1') {
      throw new Error(
        'You have already submitted an unavailability request for this date.',
      );
    }

    // If response is an object, check nested values
    if (response?.data === '-1' || response?.result === '-1') {
      throw new Error(
        'You have already submitted an unavailability request for this date.',
      );
    }


    const existingGuid1 = 'ffffffff-ffff-ffff-ffff-ffffffffffff'; // Full day unavailability
    const existingGuid2 = 'ffffffff-ffff-ffff-ffff-fffffffeffff'; // Part day unavailability
    const existingGuid3 = 'ffffffff-ffff-ffff-ffff-fffffffdffff'; // Multiple day unavailability

    if (response === existingGuid1) {
      throw new Error('A full-day unavailability request already exists.');
    } else if (response === existingGuid2) {
      throw new Error('A part-day unavailability request already exists.');
    } else if (response === existingGuid3) {
      throw new Error('A multiple-day unavailability request already exists.');
    }

    return response;
  } catch (error: any) {
    throw error;
  }
};

type AddUnavailabilityOptions = {
  mutationConfig?: MutationConfig<any>;
};

// Custom hook to use addUnavailability mutation
export const useAddUnavailability = ({
  mutationConfig,
}: AddUnavailabilityOptions = {}) => {
  const { onSuccess, onError, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: addUnavailability,
    onSuccess: (data, ...args) => {
      // Check for error condition here
      const responseData = data?.data || data;
      const result = responseData?.result || responseData;

      if (result === '-1' || result === -1 || String(result) === '-1') {
        // Treat as error
        const error = new Error(
          'You have already submitted an unavailability request for this date.',
        );
        onError?.(error, ...args);
        return;
      }

      onSuccess?.(data, ...args);
    },
    onError,
    ...restConfig,
  });
};
