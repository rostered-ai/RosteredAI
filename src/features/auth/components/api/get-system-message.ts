import { getData } from '@/services/apiservices';

export const getSystemMessage = async (id: number) => {
  return getData('notification', `message?Id=${id}`); 
};
