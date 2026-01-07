import { useQuery, UseQueryOptions } from '@tanstack/react-query';

import { getData } from '@/services/apiservices';

export const getTenantQualificationList = async (
  queryParams: Record<string, any>,
): Promise<GetMessagesResponse> => {
  const queryString = new URLSearchParams(queryParams).toString();
  return getData('staff', `/get-tenant-qualification-list?${queryString}`);
};

export interface GetMessagesResponse {
  data: [];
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

export const useGetTenantQualificationList = ({
  queryParams,
  queryConfig,
}: GetMessagesOptions) => {
  return useQuery<GetMessagesResponse, Error, GetMessagesResponse, any[]>({
    queryKey: ['getTenantQualificationList', queryParams],
    queryFn: () => getTenantQualificationList(queryParams),
    ...queryConfig,
  });
};
