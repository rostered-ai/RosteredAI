import { useMutation } from '@tanstack/react-query';
import { MutationConfig } from '@/lib/react-query';
import { postData } from '@/services/apiservices';

export const DeleteArchiveContract = ({ data }: any) => {
  return postData(
    'staff',
    `/api/Contract/archive-delete-status-contract`,
    data,
  );
};

type BulkActionLeaveStatusOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useDeleteArchive = ({
  mutationConfig,
}: BulkActionLeaveStatusOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: DeleteArchiveContract,
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
