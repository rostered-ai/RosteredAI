import { newPostData, postData } from '@/services/apiservices';
import { DocumentApiParams, DocumentListResponse } from './type';

export const deleteDocumentApi = async (
  documentId: string,
  modifiedBy: string,
) => {
  try {
    const response: any = await newPostData(
      'staff',
      `/update-contract-document-delete-flag?contractId=${documentId}&modifiedBy=${modifiedBy}`,
      {},
    );
    return {
      data: response,
    };
  } catch (error) {
    return {
      data: error,
    };
  }
};

export const updateDocumentAreaApi = async (
  documentId: string,
  modifiedBy: string,
  areas: string,
) => {
  try {
    const response = await postData('staff', `/update-contract-document-area`, {
      contractId: documentId,
      modifiedBy: modifiedBy,
      areas: areas,
    });
    return response;
  } catch (error) {
    console.error('Error deleting document:', error);
  }
};

export const getDocumentList = async ({
  tenantId,
  userId,
  employmentTypeFilter,
  templateType,
  roleTypeFilter,
  statusTypeFilter,
  contractTypeFilter,
  locationWithAreaFilter,
  tagFilter,
  isDocument,
  search = '',
  sortBy = 'CreatedDate',
  order = 'desc',
  page = 1,
  pageSize = 10,
  status,
}: DocumentApiParams) => {
  try {
    const response: DocumentListResponse = await newPostData(
      'staff',
      `/api/Contract/get-contract-communication-list`,
      {
        search: search,
        sortBy: sortBy,
        order: order,
        status: status,
        page: page,
        pageSize: pageSize,
        tenantId: tenantId,
        userId: userId,
        employmentTypeFilter: employmentTypeFilter,
        templateType: templateType,
        roleTypeFilter: roleTypeFilter,
        statusTypeFilter: statusTypeFilter,
        contractTypeFilter: contractTypeFilter,
        locationWithAreaFilter: locationWithAreaFilter,
        tagFilter: tagFilter,
        isDocument: isDocument,
      },
    );
    return {
      data: response.data.data.contract || [],
      totalRecords: response.data.data.totalRecords || 0,
      totalPages: response.data.data.totalPages || 0,
    };
  } catch (error) {
    console.error('Error fetching contract list:', error);
    return { data: [], totalRecords: 0, totalPages: 0 };
  }
};
