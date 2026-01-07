import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postDataWithoutPayload } from '@/services/apiservices';

export const validateToken = ({ data }: any) => {
  return postDataWithoutPayload(
    'notification',
    `/validate-token?UserId=${data.UserId}&resetToken=${data.resetToken}`,
  );
};

type ManageOrganisationListOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useValidateToken = ({
  mutationConfig,
}: ManageOrganisationListOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: validateToken,
  });
};
