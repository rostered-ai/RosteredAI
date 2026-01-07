import { newPostData } from '@/services/apiservices';
import {
  OnboardingSentToStaffPayload,
  OnboardingSentToStaffResponse,
} from './type';

export const onBoardingSentToStaffApi = async (
  payload: OnboardingSentToStaffPayload,
) => {
  try {
    const response: OnboardingSentToStaffResponse = await newPostData(
      'staff',
      `/api/Contract/get-contract-communications-by-tenant`,
      payload,
    );
    return {
      data: response.data.data.data,
      totalRecords: response.data.data.totalRecords,
    };
  } catch (error) {
    return { data: error };
  }
};
