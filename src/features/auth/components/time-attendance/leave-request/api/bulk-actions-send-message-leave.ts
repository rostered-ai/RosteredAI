import { useMutation } from '@tanstack/react-query';
import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const bulkSendMessagesLeave = ({ data }: any) => {
  return postData(
    'staff',
    `/api/LeaveRequest/bulk-action-send-messages-leave-request`,
    data,
  );
};

type BulkSendMessagesLeaveOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useBulkSendMessagesLeave = ({
  mutationConfig,
}: BulkSendMessagesLeaveOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: bulkSendMessagesLeave,
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
