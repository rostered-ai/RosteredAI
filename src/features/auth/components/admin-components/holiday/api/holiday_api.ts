import { getData, newPostData, postData } from '@/services/apiservices';
import { AdminHolidayListParams, HolidayListResponse } from '../type';

export const getAdminHolidayList = async ({
  search = '',
  sortBy = 'CreatedDate',
  order = 'desc',
  page = 1,
  pageSize = 10,
  status,
}: AdminHolidayListParams) => {
  try {
    const response: HolidayListResponse = await newPostData(
      'staff',
      `/get-holiday-list`,
      {
        search: search,
        sortBy: sortBy,
        order: order,
        page: page,
        status: status,
        pageSize: pageSize,
      },
    );

    return {
      data: response?.data?.data?.holidayListResponces || [],
      totalRecords: response?.data?.data?.totalRecords || 0,
      totalPages: response?.data?.data?.totalPages || 0,
    };
  } catch (error) {
    console.error('Error fetching list:', error);
    return { data: [], totalRecords: 0, totalPages: 0 };
  }
};

export const getAdminHolidayDetails = async (holidayId: string) => {
  if (!holidayId) return null;

  const response = await getData(
    'staff',
    `/get-holiday-details?holidayId=${holidayId}`,
  );

  return response;
};

export const addUpdateAdminHoliday = async (payLoad: any) => {
  if (!payLoad) return null;

  const response = await postData(
    'staff',
    `/add-update-admin-public-holiday`,
    payLoad,
  );

  return response;
};
