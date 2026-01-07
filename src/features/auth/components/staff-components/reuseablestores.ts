import { create } from 'zustand';

import { Tenant } from '@/types/admin-components-types';

type Store = {
  selectedEmployee: string;
  setSelectedEmployee: any;
};

export const useEmployeeDetails = create<Store>((set) => ({
  selectedEmployee: 'Vatsal Bhatt',
  setSelectedEmployee: (newEmployee: any) =>
    set({ selectedEmployee: newEmployee }),
}));

type ReRenderTable = {
  reRenderTable: number;
  changeValue: any;
};

export const useAPITrigger = create<ReRenderTable>((set) => ({
  reRenderTable: 0,
  changeValue: (newValue: any) => set({ reRenderTable: newValue }),
}));

type selectStaffFlow = {
  selectStaff: 0;
  changeStaffValue: any;
};

export const useStaffSwitcher = create<selectStaffFlow>((set) => ({
  selectStaff: 0,
  changeStaffValue: (newValue: any) => set({ selectStaff: newValue }),
}));

type StaffSteps = {
  staffTabId: 0;
  changeTab: any;
};

export const useSwitchTabs = create<StaffSteps>((set) => ({
  staffTabId: 0,
  changeTab: (newValue: any) => set({ staffTabId: newValue }),
}));

type StaffEmployeeDetails = {
  EmployeeDetails: {
    TblStaffId: any;
    TblTenantId: any;
    TblStaffCategoryId: any;
    FirstName: string;
    LastName: string;
    MiddleName: string;
    PrefferedName: string;
    EmailAddress: string;
    MobileNumber: string;
    PhoneNumber: string;
    DateOfBirth: string;
    Areas: string;
    DefaultArea: string;
    Contracts: string;
    Document: string;
    EmployeeStartDate: string;
  };
  changeValue: any;
};

export const useStaffEmployeeDetails = create<StaffEmployeeDetails>((set) => ({
  EmployeeDetails: {
    TblStaffId: '00000000-0000-0000-0000-000000000000',
    TblTenantId: '00000000-0000-0000-0000-000000000000',
    TblStaffCategoryId: '00000000-0000-0000-0000-000000000000',
    FirstName: '',
    LastName: '',
    MiddleName: '',
    PrefferedName: '',
    EmailAddress: '',
    MobileNumber: '',
    PhoneNumber: '',
    DateOfBirth: '',
    Areas: '',
    DefaultArea: '',
    Contracts: '',
    Document: '',
    EmployeeStartDate: '',
  },
  changeValue: (newValue: any) => set({ EmployeeDetails: newValue }),
}));

type StaffPayCondition = {
  PayConditions: {
    industryAward: string;
    employmentType: string;
    classificationLevel: string;
    allowances: string;
    additionalTags: string;
    dateOfBirth: string;
    overridingHourlyRate: number;
    annualSalary: number;
    contractedWeeklyHours: number;
  };
  changeValue: any;
};

export const useStaffPayConditions = create<StaffPayCondition>((set) => ({
  PayConditions: {
    industryAward: '',
    employmentType: '',
    classificationLevel: '',
    allowances: '',
    additionalTags: '',
    dateOfBirth: '',
    overridingHourlyRate: 0,
    annualSalary: 0,
    contractedWeeklyHours: 0,
  },
  changeValue: (newValue: any) => set({ PayConditions: newValue }),
}));

type StaffManualData = {
  StaffManualId: any;
  changeValue: any;
};

export const useManualStaff = create<StaffManualData>((set) => ({
  StaffManualId: 0,
  changeValue: (newValue: any) => set({ StaffManualId: newValue }),
}));

type ManualStaffEmployeeDetails = {
  ManualStaffEmployee: {
    TblStaffId: any;
    TblUserId: any;
    TblTenantId: any;
    TblStaffCategoryId: any;
    HiredOn: string;
    TerminatedOn: string;
    AddressLine1: string;
    AddressLine2: string;
    City: string;
    State: string;
    Country: string;
    PostCode: string;
    Status: any;
    CreatedBy: any;
    CreatedDate: string;
    ModifiedBy: any;
    ModifiedDate: string;
    FirstName: string;
    MiddleName: string;
    LastName: string;
    PrefferedName: string;
    EmailAddress: string;
    MobileNumber: string;
    PhoneNumber: string;
    DateOfBirth: string;
    Gender: string;
    PayrollCesDt: string;
    EmployeeStartDate: string;
    ProfilePic: string;
    TimeClockPasscode: string;
    PayrollId: string;
    RegType: string;
    IsDesktopLoginEnable: boolean;
  };
  changeValue: any;
};

export const useManualEmployee = create<ManualStaffEmployeeDetails>((set) => ({
  ManualStaffEmployee: {
    TblStaffId: '00000000-0000-0000-0000-000000000000',
    TblUserId: '00000000-0000-0000-0000-000000000000',
    TblTenantId: '00000000-0000-0000-0000-000000000000',
    TblStaffCategoryId: '00000000-0000-0000-0000-000000000000',
    HiredOn: '',
    TerminatedOn: '',
    AddressLine1: '',
    AddressLine2: '',
    City: '',
    State: '',
    Country: 'Australia',
    PostCode: '',
    Status: '',
    CreatedBy: '',
    CreatedDate: '',
    ModifiedBy: '',
    ModifiedDate: '',
    FirstName: '',
    MiddleName: '',
    LastName: '',
    PrefferedName: '',
    EmailAddress: '',
    MobileNumber: '',
    PhoneNumber: '',
    DateOfBirth: '',
    Gender: '',
    PayrollCesDt: '',
    ProfilePic: '',
    TimeClockPasscode: '',
    EmployeeStartDate: '',
    PayrollId: '',
    RegType: '',
    Payroll: '',
    IsDesktopLoginEnable: false,
  },
  changeValue: (newValue: any) => set({ ManualStaffEmployee: newValue }),
}));

type StaffPaperlessData = {
  StaffPaperlessId: number;
  changeValuePaperless: any;
  resetPaperless: () => void;
};

export const userPaperlessStaff = create<StaffPaperlessData>((set) => ({
  StaffPaperlessId: 0,
  changeValuePaperless: (newValue: any) => set({ StaffPaperlessId: newValue }),
  resetPaperless: () => set({ StaffPaperlessId: 0 }),
}));

type LocationArea = {
  locationDetails: any;
  changeValueLocation: any;
  resetLocationDetails: () => void;
};

export const uerLocationDetails = create<LocationArea>((set) => ({
  locationDetails: null,
  changeValueLocation: (newValue: any) => set({ locationDetails: newValue }),
  resetLocationDetails: () => set({ locationDetails: null }),
}));

type BusinessAccount = {
  buisnessAccountDetails: Tenant | null;
  changeBusinessAccountDetails: (newValue: Tenant | null) => void;
};
export const useBusinessAccountDetails = create<BusinessAccount>((set) => ({
  buisnessAccountDetails: null,
  changeBusinessAccountDetails: (newValue: Tenant | null) =>
    set({ buisnessAccountDetails: newValue }),
}));
type LocationTabs = {
  activeTabs: string;
  changeActiveTab: (newValue: string) => void;
};
export const useLocationTabs = create<LocationTabs>((set) => ({
  activeTabs: 'General',
  changeActiveTab: (newValue: string) => set({ activeTabs: newValue }),
}));

type StaffTabs = {
  activeTabs: string;
  changeActiveTab: (newValue: string) => void;
  resetStaffTabs: () => void;
};
export const useStaffTabs = create<StaffTabs>((set) => ({
  activeTabs: 'Personal',
  changeActiveTab: (newValue: string) => set({ activeTabs: newValue }),
  resetStaffTabs: () => set({ activeTabs: 'Personal' })
}));
type staffData = {
  staffDetails: any;
  changeValueStaff: any;
  resetStaffDetails: () => void;
};

export const useStaff = create<staffData>((set) => ({
  staffDetails: null,
  changeValueStaff: (newValue: any) => set({ staffDetails: newValue }),
  resetStaffDetails: () => set({ staffDetails: null }),
}));

type CustomDate = {
  customDate: any;
  changeCustomDate: any;
  resetCustomDate: () => void;
};

export const useCustomDateSelect = create<CustomDate>((set) => ({
  customDate: null,
  changeCustomDate: (newValue: any) => set({ customDate: newValue }),
  resetCustomDate: () => set({ customDate: null }),
}));
