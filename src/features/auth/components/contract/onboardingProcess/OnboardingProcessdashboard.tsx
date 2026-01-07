import { ReactNode, useState, useRef, useEffect } from 'react';
import NewStaffListing from './NewStaffListing';
import OnboardingStaff from './OnboardingStaff';
import OnboardingStaffAchived from './OnboardingStaffAchived';
import { NavLink } from 'react-router-dom';
interface Tab {
  id: string;
  label: string;
  content: ReactNode;
}

const tabs: Tab[] = [
  {
    id: 'New Staffs',
    label: 'New Employee',
    content: <NewStaffListing />,
  },
  {
    id: 'Onboarding Form Sent to Staff',
    label: 'Onboarding Form Sent to Staff',
    content: <OnboardingStaff />,
  },
  {
    id: 'Archived',
    label: 'Archived',
    content: <OnboardingStaffAchived />,
  },
];

const OnboardingProcessdashboard = () => {
  const [selectedTab, setSelectedTab] = useState<number>(0);
  const tabsListRef = useRef<HTMLDivElement>(null);

  const scrollToShowPreviousTabs = (tabIndex: number) => {
    if (tabsListRef.current && window.innerWidth <= 768) {
      // Only on mobile
      const tabButtons = tabsListRef.current.children;
      const targetTab = tabButtons[tabIndex] as HTMLElement;

      if (targetTab) {
        if (tabIndex > 0) {
          const scrollLeft = Math.max(0, targetTab.offsetLeft - 50);
          tabsListRef.current.scrollTo({
            left: scrollLeft,
            behavior: 'smooth',
          });
        } else {
          tabsListRef.current.scrollTo({
            left: 0,
            behavior: 'smooth',
          });
        }
      }
    }
  };

  const navigateToTab = (tabIndex: number) => {
    if (tabs && tabIndex >= 0 && tabIndex < tabs.length) {
      setSelectedTab(tabIndex);
      scrollToShowPreviousTabs(tabIndex);
    }
  };

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (selectedTab > 0) {
        scrollToShowPreviousTabs(selectedTab);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [selectedTab]);

  return (
    <>
      <div className="inner-page-container bg-white">
        <div className="staff-header-breadcrumb">
          <ul className="breadcrumb">
            <li>
              <NavLink to={'/app/hr'}>HR</NavLink>
            </li>
            <li className="selected">Onboarding Process Tracking</li>
          </ul>
        </div>
        <div className="text-xl md:text-3xl text-[#22222] font-semibold">
          <h1>Onboarding Process with Employee</h1>
        </div>
      </div>
      <div style={{ borderTop: '1px solid #eee' }}></div>
      <div className="p-4 md:p-7 ">
        <div className="inner-tabs-btn-group flex-row-reverse">
          <div className="inner-tabs-list-container">
            <div
              ref={tabsListRef}
              className="inner-tabs-list scrollbar-hide w-full"
            >
              {tabs.map((tab, index) => (
                <button
                  key={tab.id}
                  className={`inner-tab-btn ${selectedTab === index ? 'active' : ''}`}
                  onClick={() => navigateToTab(index)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="pt-5 pb-5">{tabs[selectedTab]?.content}</div>
      </div>
    </>
  );
};

export default OnboardingProcessdashboard;
