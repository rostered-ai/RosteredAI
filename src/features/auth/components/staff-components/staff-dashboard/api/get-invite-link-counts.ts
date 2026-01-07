import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { getData } from '@/services/apiservices';

export const getInviteRequests = (
  queryParams: Record<string, any>,
): Promise<GetInviteRequestsResponse> => {
  const queryString = new URLSearchParams(queryParams).toString();
  return getData('user', `/get-invite-requests?${queryString}`);
};

export interface GetInviteRequestsResponse {
  inviteRequests: [];
  totalRecords: number;
  totalPages: number;
}

type GetInviteRequestsOptions = {
  queryParams: Record<string, any>;
  queryConfig?: UseQueryOptions<
    GetInviteRequestsResponse,
    Error,
    GetInviteRequestsResponse,
    any[]
  >;
};

export const useGetInviteRequests = ({
  queryParams,
  queryConfig,
}: GetInviteRequestsOptions) => {
  return useQuery<
    GetInviteRequestsResponse,
    Error,
    GetInviteRequestsResponse,
    any[]
  >({
    queryKey: ['getInviteRequests', queryParams],
    queryFn: () => getInviteRequests(queryParams),
    ...queryConfig,
  });
};
