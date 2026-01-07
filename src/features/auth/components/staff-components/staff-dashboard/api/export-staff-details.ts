import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { downloadCsvFilePost, postData } from '@/services/apiservices';

export const exportStaffDetails = ({ data }: any) => {
  return downloadCsvFilePost('staff', `/staff-details-export`, data);
};

type StaffListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useExportStaffDetails = ({
  mutationConfig,
}: StaffListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: exportStaffDetails,
  });
};
