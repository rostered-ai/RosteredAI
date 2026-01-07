import { getData, postData } from '@/services/apiservices';

const SUPER_FUND_NAMES_LOOKUP_ID = 'EF48F942-8F57-409A-AC79-D69872A0594D';

export const getBankDetails = async ({ staffId }: { staffId: string }) => {
    const response: any = await getData(
        'staff',
        `/get-staff-bank-details?staffId=${staffId}`
    );
    return response;
};

export const getSuperNames = async (id: string) => {
    const response: any = await getData(
        'staff',
        `/get-look-up?LookUpTypeId=${id ?? SUPER_FUND_NAMES_LOOKUP_ID}`,
    );
    return response;

};
export const getSuperFundDetails = async ({ staffId }: { staffId: string }) => {
    const response: any = await getData(
        'staff',
        `/get-staff-super-details?staffId=${staffId}`
    );

    return response;
};

export const getBankAndSuper = async ({ staffId }: { staffId: string }) => {
    const response: any = await getData(
        'staff',
        `/get-staff-finance-details?staffId=${staffId}`
    );
    return response;
};

export const addUpdateBankDetails = async (payload: any) => {
    const response = await postData(
        'staff',
        `/add-update-staff-bank-details`, payload);
    return response;
};

export const addUpdateSuperDetails = async (
    {
        tblStaffSuperDetailId,
        tblStaffId,
        isExistingSuper,
        isAPRAFund,
        smsfSuperName,
        superNameId,
        memberNum,
        fundABN,
        accountName,
        bsbNum,
        accountNum,
        createdBy,
        RemoveAttachment = ""
    }: Record<string, unknown>,
    formData?: FormData,
) => {

    const payload: any = {};

    if (tblStaffSuperDetailId)
        payload.tblStaffSuperDetailId = tblStaffSuperDetailId;

    if (tblStaffId) payload.tblStaffId = tblStaffId;

    payload.isExistingSuper = String(isExistingSuper);
    payload.isAPRAFund = String(isAPRAFund);

    if (smsfSuperName) payload.smsfSuperName = smsfSuperName;
    if (superNameId) payload.superNameId = superNameId;
    if (memberNum) payload.memberNum = memberNum;
    if (fundABN) payload.fundABN = fundABN;
    if (accountName) payload.accountName = accountName;
    if (bsbNum) payload.bsbNum = bsbNum;
    if (accountNum) payload.accountNum = accountNum;
    if (createdBy) payload.createdBy = createdBy;
    if (RemoveAttachment) payload.RemoveAttachment = RemoveAttachment;

    const queryString = new URLSearchParams(payload).toString();

    const response = await postData(
        'staff',
        `/add-update-staff-super-details?${queryString}`, formData);
    return response;
};

export const fetchStaffDetails = async (staffId: string) => {
    const response: any = await getData(
        'staff',
        `api/staff/get-staff?ID=${staffId}`,
    );
    return response;
}