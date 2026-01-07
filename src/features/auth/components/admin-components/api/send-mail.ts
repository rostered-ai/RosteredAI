/* eslint-disable import/no-unresolved */
import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postDataWithFormData } from '@/services/apiservices';

const headers = {
  accept: 'text/plain',
  'Content-Type': 'multipart/form-data',
};

export const SendMail = ({ data }: any) => {
  const { Template, ToEmail, Subject, Body, AttachFiles } = data;
  console.log(data, 'queysd');
  const formDataToSend = new FormData();
  if (AttachFiles) {
    formDataToSend.append('AttachFiles', AttachFiles);
  }

  return postDataWithFormData(
    'notification',
    `/send-dynamic-email?Template=${Template}&ToEmail=${ToEmail}&Subject=${Subject}&Body=${Body}`,
    formDataToSend,
    headers,
  );
};

type SendMailOptions = {
  mutationConfig?: MutationConfig<any>;
};

export const useSendMail = ({ mutationConfig }: SendMailOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: SendMail,
  });
};
