import { newPostData } from '@/services/apiservices';
import { NewEmployeePayload, EmployeesResponse } from './type';

export const getNewEmployee = async (payload: NewEmployeePayload) => {
  try {
    const response: EmployeesResponse = await newPostData(
      'user',
      `get-new-employees`,
      payload,
    );
    return {
      data: response.data.data.employees,
      totalRecords: response.data.data.totalRecords,
    };
  } catch (error) {
    return { data: error };
  }
};
