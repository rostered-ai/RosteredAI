import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { getData } from '@/services/apiservices';

export const getMergeStaffList = (
  queryParams: Record<string, any>,
): Promise<GetMergeStaffListResponse> => {
  const queryString = new URLSearchParams(queryParams).toString();
  return getData('user', `merge-staff-list?${queryString}`);
};

export interface GetMergeStaffListResponse {
  list: any[];
}

type GetMergeStaffListOptions = {
  queryParams: Record<string, any>;
  queryConfig?: UseQueryOptions<
    GetMergeStaffListResponse,
    Error,
    GetMergeStaffListResponse,
    any[]
  >;
};

export const useGetMergeStaffList = ({
  queryParams,
  queryConfig,
}: GetMergeStaffListOptions) => {
  return useQuery<
    GetMergeStaffListResponse,
    Error,
    GetMergeStaffListResponse,
    any[]
  >({
    queryKey: ['getMergeStaffList', queryParams],
    queryFn: () => getMergeStaffList(queryParams),
    ...queryConfig,
  });
};
