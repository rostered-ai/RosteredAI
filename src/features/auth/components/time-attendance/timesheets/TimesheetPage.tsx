import React, { useState } from 'react';
import { Box } from '@mui/material';
import TimesheetStats from './components/TimesheetStats';
import { TimesheetHeader } from './components/TimesheetHeader';
import { TimesheetTabs } from './components/TimesheetTabs';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';

export const TimesheetPage = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedTab, setSelectedTab] = React.useState(0);

  const bulkActions = [
    {
      text: 'Approve Requests',
      action: () => {},
      mode: 'approve-leaves-bulk',
    },
    {
      text: 'Decline Requests',
      action: () => {},
      mode: 'decline-leaves-bulk',
    },
    {
      text: 'Send Message',
      action: () => {},
      mode: 'send-message-leaves-bulk',
    },
  ];
  return (
    <>
      <Box className="inner-page-title bg-light">
        {/* Header row */}
        <TimesheetHeader setAnchorEl={setAnchorEl} anchorEl={anchorEl} />

        {/* Stats row */}
        <TimesheetStats />

        {/* Tabs row */}
      </Box>
      <div className="inner-page-container">
        <TimesheetTabs
          setSelectedTab={setSelectedTab}
          selectedTab={selectedTab}
        />
        <div className="time-attendance-request-filters table-filters">
          <TableFilterSection
            isFilter={true}
            onSearchChange={() => {}}
            actions={bulkActions}
            selectedRowsCount={0}
            // filterComponent={
            //   <FilterLeaveRequest
            //     selectedFilters={selectedFilters}
            //     setSelectedFilters={setSelectedFilters}
            //   />
            // }
            searchPlaceholderText="Search by name and reason"
            addButtonText=""
            // addButtonText={'New Leave Request'}
            // addButtonTextOnClick={() => {}}
          />{' '}
        </div>
      </div>
    </>
  );
};
