import { getData, postData } from '@/services/apiservices';
import { AddEventPayload, GetEventDetailsParams, GetEventListParams } from '../../type';

export const getEventList = async ({
  tenantId,
  tenantLocationId,
  sortBy = 'CreatedDate',
  order = 'desc',
  page = 1,
  pageSize = 10,
  searchTerm,
  status = null
}: GetEventListParams) => {
  try {
    const payload: Record<string, string> = {};

    if (searchTerm) payload.search = searchTerm;
    if (tenantId) payload.tenantId = tenantId;
    if (tenantLocationId) payload.tenantLocationId = tenantLocationId;
    if (sortBy) payload.sortBy = sortBy;
    if (order) payload.order = order;
    if (page) payload.page = String(page);
    if (pageSize) payload.pageSize = String(pageSize);
    if (status) payload.status = String(status);

    const response: any = await postData("staff", `/get-event-list`, payload);
    return response;
  } catch (error) {
    console.error("Error fetching event list:", error);
    return { data: [], totalRecords: 0, totalPages: 0 };
  }
};

export const getEventDetails = async ({ eventId }: GetEventDetailsParams) => {
  try {
    const response: any = await getData(
      'staff',
      `/get-event-details?eventId=${eventId}`
    );

    return response;
  } catch (error) {
    console.error('Error fetching contract list:', error);
    return { data: [], totalRecords: 0, totalPages: 0 };
  }
};

export const addUpdateEvent = async (payload: AddEventPayload) => {
  try {
    const response = await postData(
      'staff',
      `/add-update-event`, payload);
    return response;
  } catch (error) {
    console.error('Error update status:', error);
    return { error };
  }
};

export const deleteEvent = async (eventId: string, modifiedBy: string) => {
  try {
    const response: any = await getData(
      'staff',
      `/delete-event?eventId=${eventId}&modifiedBy=${modifiedBy}`
    );
    return response;
  } catch (error) {
    console.error('Error deleting event:', error);
    return { error };
  }
};