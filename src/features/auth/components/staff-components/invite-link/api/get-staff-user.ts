import { getData } from '@/services/apiservices';

export const getStaffUserById = async (id: number) => {
  return getData('staff', `/staff-user?Id=${id}`); //
};
