import { getData, postData } from '@/services/apiservices';

const TAX_FILE_LOOKUP_ID = '5E7C6E9C-1E35-4B7F-BFAE-E512DD415898';

export const getCountryList: any = async () => await getData(
  'staff',
  `/get-look-up?LookUpTypeId=${TAX_FILE_LOOKUP_ID}`,
);

export const addUpdateTax = async (payload: any) => await postData(
  'staff',
  `/tax-declaration/create-update`, payload);


export const getTaxFile = async (payload: any) => await postData(
  'staff',
  `/tax-declaration/get`, payload);

