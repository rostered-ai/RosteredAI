import { create } from 'zustand';

const tabs = {
  personalDetails: 'Personal Details',
  hr: 'HR',
  qualification: 'Qualifications',
  bank: 'Bank',
  taxDeclaration: 'Tax Declaration',
};

interface ProfileState {
  activeTabs: string;
  tabs: typeof tabs;
  setActiveTabs: (tab: string) => void;
}

export const useProfileState = create<ProfileState>((set) => ({
  activeTabs: tabs.personalDetails,
  tabs,
  setActiveTabs: (tab) => set({ activeTabs: tab }),
}));
