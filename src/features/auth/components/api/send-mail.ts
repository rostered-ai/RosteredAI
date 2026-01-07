/* eslint-disable import/no-unresolved */
import { useMutation } from '@tanstack/react-query';

import { MutationConfig } from '@/lib/react-query';
import { postDataWithFormData } from '@/services/apiservices';

const headers = {
  accept: 'text/plain',
  'Content-Type': 'multipart/form-data',
};

export const SendMail = ({
  data,
  endPoint,
}: {
  data: any;
  endPoint: string;
}) => {
  console.log(data, 'mailDasta');
  const { ToEmail, Subject, Body, AttachFiles } = data.data;

  const formDataToSend = new FormData();
  if (AttachFiles) {
    formDataToSend.append('Attachments', AttachFiles);
  }

  return postDataWithFormData(endPoint=== 'send-user-emails'?'user':'tenant', 
    `${endPoint}?SendtTo=${ToEmail}&Subject=${Subject}&Body=${Body}`,
    formDataToSend,
    headers,
  );
};

type SendMailOptions = {
  mutationConfig?: MutationConfig<any>;
  endPoint?: string;
};

export const useSendMail = ({
  mutationConfig,
  endPoint,
}: SendMailOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: (data) => SendMail({ data, endPoint: endPoint || '' }),
  });
};
