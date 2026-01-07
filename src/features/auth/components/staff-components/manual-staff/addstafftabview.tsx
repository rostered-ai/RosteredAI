import { Box, Stack, Tabs, Typography, Paper } from '@mui/material';
import React from 'react';

import BagIcon from '../../../../../assets/BagIcon.svg';
import DollarIcon from '../../../../../assets/DollarIcon.svg';
import FlightIcon from '../../../../../assets/FlightIcon.svg';
import TimeIcon from '../../../../../assets/TimeIcon.svg';
import UserIcon from '../../../../../assets/userLogo.svg';
import { StyledTab } from '../staffhelpers';

import { AddStaffAuditHistory } from './addstaffaudithistorytable';
import { AddstaffPersonalTab } from './addstaffpersonaltab';

const TabPanel = (props: any) => {
  const { children, value, index } = props;
  return (
    value === index && (
      <Paper elevation={0} sx={{ p: 3, width: '75%' }}>
        {children}
      </Paper>
    )
  );
};

const tabData = [
  {
    label: 'Personal',
    content: <AddstaffPersonalTab />,
    icon: <img src={UserIcon} alt="user-logo-manual" />,
  },
  {
    label: 'Pay Conditions',
    content: 'Pay Conditions',
    icon: <img src={DollarIcon} alt="doller" />,
  },
  {
    label: 'Time & Attendance',
    content: 'Time & Attendance',
    icon: <img src={TimeIcon} alt="" />,
  },
  {
    label: 'Leave & Unavailability',
    content: 'Leave & Unavailability',
    icon: <img src={FlightIcon} alt="" />,
  },
  {
    label: 'Employee Audit History',
    content: <AddStaffAuditHistory />,
    icon: <img src={BagIcon} alt="Employee Audit History" />,
  },
];

export const AddStaffTabView = () => {
  const [value, setValue] = React.useState(0);

  return (
    <React.Fragment>
      <Stack direction="row" gap={2}>
        <Tabs
          orientation="vertical"
          value={value}
          onChange={(_event, newValue) => setValue(newValue)}
          sx={{
            '& .MuiTabs-flexContainer': {
              gap: 1,
            },
            '& .MuiTabs-indicator': {
              display: 'none',
            },
            maxHeight: '350px',
            overflow: 'auto',
            background: '#F8F8F8',
            padding: '24px',
            borderRadius: '20px',
          }}
        >
          {tabData.map((tab, index) => (
            <StyledTab
              key={index}
              label={
                <Stack direction="row" alignItems="center" gap={1}>
                  {tab.icon}
                  <Box>
                    <Typography fontWeight={600} whiteSpace="nowrap">
                      {tab.label}
                    </Typography>
                  </Box>
                </Stack>
              }
            />
          ))}
        </Tabs>
        {tabData.map((tab, index) => (
          <TabPanel key={index} value={value} index={index}>
            {tab.content}
          </TabPanel>
        ))}
      </Stack>
    </React.Fragment>
  );
};
