import ProfileLayout from './ProfileLayout';
import ProfileTabs from './ProfileTabs';
import { useProfileState } from './hook/useProfileState';

import BankSuperFund from './bank/bankSuperFund';
import PersonalDetails from './personal-details/PersonalDetails';
import TaxDeclaration from '@/features/auth/components/staff-components/tax-declaration/taxDeclaration';
import StaffQualificationList from '@/features/auth/components/staff-components/qualification/StaffQualificationList';

export const ProfileDashboard = () => {
  const { activeTabs, tabs } = useProfileState();

  return (
    <ProfileLayout>
      {activeTabs === tabs.hr && <ProfileTabs />}
      {activeTabs === tabs.qualification && (
        <StaffQualificationList isStaff={true} />
      )}
      {activeTabs === tabs.bank && <BankSuperFund />}
      {activeTabs === tabs.personalDetails && <PersonalDetails />}
      {activeTabs === tabs.taxDeclaration && <TaxDeclaration isStaff={true} />}
    </ProfileLayout>
  );
};
