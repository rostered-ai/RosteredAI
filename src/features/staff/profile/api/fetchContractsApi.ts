import { newPostData } from '@/services/apiservices';
import { Contract } from '../type';
import { FetchContractsParams } from './type';

export const fetchContractsApi = async ({
  user,
  staffUserId,
  page,
  pageSize,
  selectedTab,
  isDocument = false,
}: FetchContractsParams) => {
  let statusIds: string[] = [];

  if (selectedTab === 0) {
    statusIds = ['1B3A2AC7-CF3C-4CA1-908D-9BE5D8290D6E']; // Pending / Draft
  } else if (selectedTab === 1) {
    statusIds = ['e833aa07-071f-445b-8a93-33ef108bf3c1']; // Approved / Signed
  } else if (selectedTab === 2) {
    statusIds = ['c900ed8f-4bce-4dda-9db0-bf8b37c9bb55']; // Rejected / Expired
  }

  try {
    const response: any = await newPostData(
      'staff',
      '/api/Contract/get-contract-list-employee',
      {
        tblTenentId: user?.tenantId,
        userID: user?.defaultRole === 'TenantAdmin' ? staffUserId : user?.id,
        page,
        pageSize,
        statusIds, // ✅ Added missing comma
        isDocument, // ✅ Simplified syntax
      },
    );

    return {
      data: response.data.data as Contract[],
      totalRecords: response.data.totalRecords,
      currentPage: response.data.currentPage,
    };
  } catch (error) {
    console.error('Error fetching contracts:', error);
    return {
      data: [],
      totalRecords: 0,
      currentPage: 0,
    };
  }
};
