import { getData, postData } from '@/services/apiservices';


export const getAdminHolidayDetails = async (holidayId: string) => {
    if (!holidayId) return null;

    const response = await getData(
        'staff',
        `/get-holiday-details?holidayId=${holidayId}`,
    );

    return response;
};

export const addUpdateAdminHoliday = async (payLoad: any) => {
    if (!payLoad) return null;

    const response = await postData(
        'staff',
        `/add-update-admin-public-holiday`,
        payLoad,
    );

    return response;
};
