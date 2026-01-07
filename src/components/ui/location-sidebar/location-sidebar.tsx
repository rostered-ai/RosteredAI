import React from 'react';

import { LOCATION_TABS } from '@/constants/location-tabs';
import { useLocationTabs } from '@/features/auth/components/staff-components/reuseablestores';
import { cn } from '@/utils/cn';

const LocationSidebar = () => {
  const { activeTabs, changeActiveTab } = useLocationTabs();

  return (
    <ul>
      {Object.values(LOCATION_TABS).map((item) => (
        <li key={item}>
          <button
            onClick={() => changeActiveTab(item)}
            className={cn(
              'details-sidebar-link',
              activeTabs === item
                ? 'active'
                : '',
            )}
          >
            <span className='details-sidebar-title'>{item}</span>
            <span className="details-sidebar-arrow">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.19535 5.84545L3.13802 4.90478L8.00002 9.76412L12.862 4.90479L13.8047 5.84812L8.94269 10.7048C8.69265 10.9547 8.35357 11.0952 8.00002 11.0952C7.64647 11.0952 7.30739 10.9547 7.05735 10.7048L2.19535 5.84545Z" fill="#01ADEF"></path></svg>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default LocationSidebar;
