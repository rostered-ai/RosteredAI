import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { getData } from '@/services/apiservices';

export const getMessages = (
  queryParams: Record<string, any>,
): Promise<GetMessagesResponse> => {
  const queryString = new URLSearchParams(queryParams).toString();
  return getData( 'notification',`get-messages?${queryString}`);
};

export interface GetMessagesResponse {
  systemMessages: [];
  totalRecords: number;
}

type GetMessagesOptions = {
  queryParams: Record<string, any>;
  queryConfig?: UseQueryOptions<
    GetMessagesResponse,
    Error,
    GetMessagesResponse,
    any[]
  >;
};

export const useGetMessages = ({
  queryParams,
  queryConfig,
}: GetMessagesOptions) => {
  return useQuery<GetMessagesResponse, Error, GetMessagesResponse, any[]>({
    queryKey: ['getMessages', queryParams],
    queryFn: () => getMessages(queryParams),
    ...queryConfig,
  });
};
