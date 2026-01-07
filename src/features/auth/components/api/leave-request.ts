import { useQuery, UseQueryOptions } from '@tanstack/react-query';

import { getData } from '@/services/apiservices';

export const getLeaveRequest = (
  queryParams: Record<string, any>,
): Promise<GetMessagesResponse> => {
  const queryString = new URLSearchParams(queryParams).toString();
  return getData('staff', `api/LeaveRequest/get-leave-request?${queryString}`);
};

export interface GetMessagesResponse {
  leaveRequsts: [];
  totalRecords: number;
  message: string;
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

export const useGetLeaveRequest = ({
  queryParams,
  queryConfig,
}: GetMessagesOptions) => {
  return useQuery<GetMessagesResponse, Error, GetMessagesResponse, any[]>({
    queryKey: ['getMessages', queryParams],
    queryFn: () => getLeaveRequest(queryParams),
    ...queryConfig,
  });
};
