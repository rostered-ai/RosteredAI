import { useMutation } from '@tanstack/react-query';
import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

// ⬇️ Function to call the bulk action API
export const bulkActionUnavailabilityStatus = ({ data }: any) => {
  return postData(
    'staff',
    `/api/StaffUnavailability/staff-unavailability-bulk-action`,
    data,
  );
};

type BulkActionUnavailabilityStatusOptions = {
  mutationConfig?: MutationConfig<any>;
};

// ⬇️ Custom hook for the bulk unavailability status action
export const useBulkActionUnavailabilityStatus = ({
  mutationConfig,
}: BulkActionUnavailabilityStatusOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: bulkActionUnavailabilityStatus,
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
