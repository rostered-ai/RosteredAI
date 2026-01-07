import { getData, postData } from '@/services/apiservices';
import { GetHolidayListParams } from '../type';

export const getHolidayList = async ({
  search = '',
  sortBy = 'CreatedDate',
  order = 'desc',
  page = 1,
  pageSize = 10,
  status = null,
  tenantId,
  locationId,
}: GetHolidayListParams) => {
  try {
    const payload: GetHolidayListParams = {
      search: search,
      sortBy: sortBy,
      order: order,
      page: page,
      status: status,
      pageSize: pageSize,
    };

    if (tenantId) payload.tenantId = tenantId;
    if (locationId) payload.locationId = locationId;

    const response: any = await postData(
      'staff',
      `/get-tenant-holiday-list`,
      payload,
    );

    return {
      data: response?.tennantHolidayList || [],
      totalRecords: response?.totalRecords || 0,
      totalPages: response?.totalPages || 0,
    };
  } catch (error) {
    console.error('Error fetching event list:', error);
    return { data: [], totalRecords: 0, totalPages: 0 };
  }
};

export const addUpdateHoliday = async (payLoad: any) => {
  if (!payLoad) return null;

  const response = await postData(
    'staff',
    `/add-update-tenant-holiday`,
    payLoad,
  );

  return response;
};

export const deleteHoliday = async (holidayId: string, modifiedBy: string) => {
  try {
    const response: any = await getData(
      'staff',
      `/delete-tenant-holiday-date?tenantHolidayId=${holidayId}&modifiedBy=${modifiedBy}`,
    );
    return response;
  } catch (error) {
    console.error('Error deleting holiday:', error);
    return { error };
  }
};

export const getHolidayDetails = async (holidayId: string) => {
  if (!holidayId) return null;

  const response = await getData(
    'staff',
    `/get-tenant-holiday-details?tenantHolidayId=${holidayId}`,
  );

  return response;
};
