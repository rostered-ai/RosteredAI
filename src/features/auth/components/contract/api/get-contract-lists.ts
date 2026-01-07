import { postData } from "@/services/apiservices";

export const getContractList = async (tenantId: any) => {
  try {
    const response = await postData(
      'staff',
      `/api/Contract/get-employee-onboarding`,
      {
        search: "",
        sortBy: "CreatedDate",
        order: "desc",
        status: null,
        page: 1,
        pageSize: 10,
        tenantId: tenantId
      },
    );
    return response || [];
  } catch (error) {
    console.error('Error fetching contract list:', error);
    return [];
  }
};
