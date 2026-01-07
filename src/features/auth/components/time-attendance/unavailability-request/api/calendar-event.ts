import { useQuery, UseQueryOptions } from '@tanstack/react-query';

import { getDataWithoutFormat } from '@/services/apiservices';

export const getCalendarEvents = (
  queryParams: Record<string, any>,
): Promise<any> => {
  const queryString = new URLSearchParams(queryParams).toString();
  return getDataWithoutFormat(
    'staff',
    `api/StaffUnavailability/get-staff-unavailability-calendarevents-by-id?${queryString}`,
  );
};

export interface GetMessagesResponse {
  totalDiscouragements: number;
  events: [];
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

export const useGetCalendarEvents = ({ queryParams, queryConfig }: any) => {
  return useQuery<any, Error, any, any[]>({
    queryKey: ['getMessages', queryParams],
    queryFn: () => getCalendarEvents(queryParams),
    ...queryConfig,
  });
};
