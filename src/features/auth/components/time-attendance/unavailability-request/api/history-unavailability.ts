import { useQuery, UseQueryOptions } from '@tanstack/react-query';

import { getData } from '@/services/apiservices';

export const getStaffUnavailability = (
  queryParams: Record<string, any>,
): Promise<GetMessagesResponse> => {
  const queryString = new URLSearchParams(queryParams).toString();
  return getData(
    'staff',
    `api/StaffUnavailability/get-staff-unavailability-list-by-id?${queryString}`,
  );
};

export interface GetMessagesResponse {
  staffUnavailabilities: [];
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

export const useGetStaffUnavailability = ({
  queryParams,
  queryConfig,
}: GetMessagesOptions) => {
  return useQuery<GetMessagesResponse, Error, GetMessagesResponse, any[]>({
    queryKey: ['getMessages', queryParams],
    queryFn: () => getStaffUnavailability(queryParams),
    ...queryConfig,
  });
};
