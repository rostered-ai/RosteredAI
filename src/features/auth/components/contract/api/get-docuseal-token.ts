import { postData } from '@/services/apiservices';

export const getDocusealToken = async (templateId: number | null) => {
  try {
    const response = await postData(
      'staff',
      `/api/Contract/get-preview-pdf-token`,
      {
        templateId: templateId,
      },
    );
    return response || [];
  } catch (error) {
    console.error('Error fetching contract list:', error);
    return [];
  }
};
