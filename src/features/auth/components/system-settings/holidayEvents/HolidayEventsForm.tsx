import { ReactNode, useRef, useState } from 'react';
import EventsList from './events/eventsList';
import HolidayList from './holidays/holidayList';

interface Tab {
  id: string;
  label: string;
  heading: string;
  content: ReactNode;
}

interface HolidayEventsFormProps {
  children?: ReactNode;
  className?: string;
  tenantLocationId: string;
}
const HolidayEventsForm = ({
  children,
  className,
  tenantLocationId,
}: HolidayEventsFormProps) => {
  const tabsListRef = useRef<HTMLDivElement>(null);

  const tabs: Tab[] = [
    {
      id: 'publicHolidayList',
      label: tenantLocationId ? 'Holidays' : 'Public Holidays',
      heading: tenantLocationId ? '' : 'Public Holiday Settings',
      content: <HolidayList tenantLocationId={tenantLocationId} />,
    },
    {
      id: 'events',
      label: 'Events',
      heading: tenantLocationId ? '' : 'Events',
      content: <EventsList tenantLocationId={tenantLocationId} />,
    },
  ];

  const [selectedTab, setSelectedTab] = useState<number>(0);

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

  return (
    <div className="px-[30px] ">
      <div
        className={`z-[9] lg:top-[87px] md:top-[83px] sm:top-[60px] top-[73px] sticky pt-[20px] bg-white ${className ?? ''}`}
      >
        {children}
        {/* Tabs  */}
        <div className="inner-tabs-btn-group flex-row-reverse">
          <div className="inner-tabs-list-container">
            <div
              ref={tabsListRef}
              className="inner-tabs-list scrollbar-hide w-full"
            >
              {tabs.map((tab, index) => (
                <button
                  key={tab.id}
                  className={`inner-tab-btn pl-0 ${selectedTab === index ? 'active' : ''}`}
                  onClick={() => navigateToTab(index)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div>
        {tabs[selectedTab]?.heading && (
          <h1 className="text-xl font-semibold pb-[6px] pt-[30px] relative z-0">
            {tabs[selectedTab]?.heading}
          </h1>
        )}
        <div>{tabs[selectedTab]?.content}</div>
      </div>
    </div>
  );
};

export default HolidayEventsForm;
