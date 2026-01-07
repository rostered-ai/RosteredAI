import { useQuery, UseQueryOptions } from '@tanstack/react-query';

import { getData } from '@/services/apiservices';

export const getQualificationList = async (
  queryParams: Record<string, any>,
): Promise<GetMessagesResponse> => {
  const queryString = new URLSearchParams(queryParams).toString();
  return getData('staff', `/get-qualification-list?${queryString}`);
};

export interface GetMessagesResponse {
  qualificationlistDetails: [];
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

export const useGetQualificationList = ({
  queryParams,
  queryConfig,
}: GetMessagesOptions) => {
  return useQuery<GetMessagesResponse, Error, GetMessagesResponse, any[]>({
    queryKey: ['getQualificationList', queryParams],
    queryFn: () => getQualificationList(queryParams),
    ...queryConfig,
  });
};
