import { useMutation } from '@tanstack/react-query';
import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

// ⬇️ Function to call the bulk action API
export const bulkActionLeaveStatus = ({ data }: any) => {
  return postData(
    'staff',
    `/api/LeaveRequest/bulk-action-status-leave-request`,
    data,
  );
};

type BulkActionLeaveStatusOptions = {
  mutationConfig?: MutationConfig<any>;
};

// ⬇️ Custom hook for the bulk leave status action
export const useBulkActionLeaveStatus = ({
  mutationConfig,
}: BulkActionLeaveStatusOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: bulkActionLeaveStatus,
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
