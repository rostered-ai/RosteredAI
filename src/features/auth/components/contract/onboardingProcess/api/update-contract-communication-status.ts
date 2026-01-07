import { postData } from '@/services/apiservices';

export const UpdateContractCommunicationStatus = async (
  contractCommunicationId: string | null,
  modifiedBy: string | null,
  statusId: string,
  isArchive: boolean,
  comment: string,
) => {
  try {
    const response = await postData(
      'staff',
      `/api/Contract/update-contract-status-and-delete`,
      {
        contractCommunicationId: contractCommunicationId,
        modifiedBy: modifiedBy,
        statusId: statusId,
        isArchive: isArchive,
        comment: comment,
        ipAddress: '',
        isDelete: false,
      },
    );
    return response;
  } catch (error) {
    console.error('Error update status:', error);
    return error;
  }
};
