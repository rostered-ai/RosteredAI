import { postDataWithoutPayload } from '@/services/apiservices';

export const getDocusealTemplate = async (templateId: number | null) => {
  try {
    const response = await postDataWithoutPayload(
      'staff',
      `/api/Contract/call-docuseal-template?tempid=${templateId}`,
    );
    return response || [];
  } catch (error) {
    console.error('Error fetching contract list:', error);
    return [];
  }
};
