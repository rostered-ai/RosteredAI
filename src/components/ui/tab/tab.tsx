import { useRef } from 'react';
import { useCustomDateSelect } from '@/features/auth/components/staff-components/reuseablestores';

const Tab = ({ selectedTab, setSelectedTab, children, tabs }: TabProps) => {
  const { resetCustomDate } = useCustomDateSelect();
  const tabsListRef = useRef<HTMLDivElement>(null);

  const scrollToShowPreviousTabs = (tabIndex: number) => {
    if (tabsListRef.current && window.innerWidth <= 768) {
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
    resetCustomDate();
    if (tabs && tabIndex >= 0 && tabIndex < tabs.length) {
      setSelectedTab(tabIndex);
      scrollToShowPreviousTabs(tabIndex);
    }
  };
  return (
    <div className="">
      {' '}
      <div className="mb-4">
        <div className="inner-tabs-btn-group flex-row-reverse">
          <div className="inner-tabs-list-container">
            <div
              ref={tabsListRef}
              className="inner-tabs-list scrollbar-hide w-full"
            >
              {tabs.map((tab, index) => (
                <button
                  key={tab + index}
                  className={`inner-tab-btn ${selectedTab === index ? 'active' : ''}`}
                  onClick={() => navigateToTab(index)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
};

export default Tab;
