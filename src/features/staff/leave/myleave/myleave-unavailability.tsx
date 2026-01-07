import React, { useRef, useState } from 'react';

import MyLeaveTable from './myleave-table';
import UnavailabilityTable from './unavailability-table';
import { useCustomDateSelect } from '@/features/auth/components/staff-components/reuseablestores';
import { usePermissionContext } from '@/context/permission-context';

export const MyLeaveUnavailability: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const { resetCustomDate } = useCustomDateSelect();

  const { hasPermission } = usePermissionContext();

  const leavePermission = {
    isView: hasPermission('Leave.Leave', 'view'),
    isManage: hasPermission('Leave.Leave', 'manage'),
    isDelete: hasPermission('Leave.Leave', 'delete'),
  };

  const UnavailabilityPermission = {
    isView: hasPermission('Unavailability.Unavailability', 'view'),
    isManage: hasPermission('Unavailability.Unavailability', 'manage'),
    isDelete: hasPermission('Unavailability.Unavailability', 'delete'),
  };

  const tabs = ['My Leave', 'Unavailability', 'Balances'];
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
      <div className="px-4 md:px-7  md:pt-7">
        <div className="inner-tabs-btn-group flex-row-reverse">
          <div className="inner-tabs-list-container">
            <div
              ref={tabsListRef}
              className="inner-tabs-list scrollbar-hide w-full"
            >
              {tabs.map((tab, index) => (
                <button
                  key={index}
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
      {selectedTab === 0 && <MyLeaveTable />}
      {selectedTab === 1 && <UnavailabilityTable />}
    </div>
  );
};
