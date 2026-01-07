import { cn } from '@/utils/cn';
import { useProfileState } from '@/features/staff/profile/hook/useProfileState';
import { AppSidebarProps } from './type';

import HREmployeeIcon from '@/assets/hr/hr.svg';
import QualificationIcon from '@/assets/hr/qualifications.svg';
import BankIcon from '@/assets/hr/bank.svg';
import PersonalDetailsIcon from '@/assets/hr/personal-details.svg';
import TaxDeclarationIcon from '@/assets/hr/tax-declaration.svg';

const AppSidebar = ({ iconSize }: AppSidebarProps) => {
  const profileState = useProfileState();

  const tabIcons: Record<string, string> = {
    [profileState.tabs.hr]: HREmployeeIcon,
    [profileState.tabs.qualification]: QualificationIcon,
    [profileState.tabs.bank]: BankIcon,
    [profileState.tabs.personalDetails]: PersonalDetailsIcon,
    [profileState.tabs.taxDeclaration]: TaxDeclarationIcon,
  };

  return (
    <aside className={`staff-sidebar size-${iconSize}`}>
      <ul>
        {Object.values(profileState.tabs).map((tab) => (
          <li key={tab}>
            <button
              type="button"
              className={cn(
                'staff-sidebar-link',
                profileState.activeTabs === tab ? 'active' : '',
              )}
              onClick={() => profileState.setActiveTabs(tab)}
            >
              <span className="staff-sidebar-icon-title">
                <span className="staff-sidebar-icon">
                  <img src={tabIcons[tab]} alt="HR Employee" />
                </span>
                <span className="staff-sidebar-title">{tab}</span>
              </span>
              <span className="staff-sidebar-arrow">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M2.19535 5.84545L3.13802 4.90478L8.00002 9.76412L12.862 4.90479L13.8047 5.84812L8.94269 10.7048C8.69265 10.9547 8.35357 11.0952 8.00002 11.0952C7.64647 11.0952 7.30739 10.9547 7.05735 10.7048L2.19535 5.84545Z"
                    fill="#01ADEF"
                  />
                </svg>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default AppSidebar;
