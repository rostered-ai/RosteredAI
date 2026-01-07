import { Menu, MenuItem } from '@mui/material';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

import TableTitle from '@/components/ui/table-title/table-title';
import { getUserAI } from '@/lib/auth';
import { downloadCsvFile } from '@/services/apiservices';

import { useCustomDateSelect } from '../../staff-components/reuseablestores';

import { ApproveLeaveTable } from './approve-leave';
import { DeclineLeaveTable } from './decline-leave';
import { PendingLeaveTable } from './pending-leave';
import NoAccessContent from '@/pages/NoAccessContent';
import { usePermissionContext } from '@/context/permission-context';

export const LeaveRequest = () => {
  // const leavePermission = usePermission('Leave');
  const { hasPermission } = usePermissionContext();
  const leavePermission = {
    isView: hasPermission('Leave.Leave', 'view'),
    isManage: hasPermission('Leave.Leave', 'manage'),
    isDelete: hasPermission('Leave.Leave', 'delete'),
  };

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedTab, setSelectedTab] = useState(0);
  const { resetCustomDate } = useCustomDateSelect();
  const location = useLocation();
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({});
  const handleClose = () => {
    setAnchorEl(null);
  };
  const user = getUserAI();
  const handleLocationClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  useEffect(() => {
    return () => {
      resetCustomDate();
    };
  }, [location]);

  const csvDownlod = async () => {
    try {
      await downloadCsvFile(
        'staff',
        `/api/LeaveRequest/export-to-csv?TenantId=${user?.tenantId}&LeaveStatus=${selectedTab === 0 ? 'pending' : selectedTab === 1 ? 'declined' : 'approved'}`,
      );
    } catch (err: any) {
      console.error('Error fetching data:', err);
    }
  };

  const actions = [
    { text: 'Export Leave to .csv', action: csvDownlod, mode: 'sendmail' },
    { text: 'View Leave Type', action: handleClose, mode: 'tag' },
    { text: 'Manage Leave Balances', action: handleClose, mode: 'edit' },
    { text: 'Leave Calendar', action: handleClose, mode: 'changestatus' },
  ];

  const tabs = [
    {
      label: 'Pending Leave',
      icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M18.6091 11.1667H16.1666C15.2457 11.1667 14.4999 10.4208 14.4999 9.5V5.82833C13.2774 5.32917 11.8791 5.17417 10.4141 5.51917C7.90406 6.11 5.92406 8.185 5.4524 10.72C4.66323 14.9642 7.89906 18.6667 11.9999 18.6667C15.6816 18.6667 18.6666 15.6817 18.6666 12C18.6666 11.7175 18.6432 11.44 18.6091 11.1667ZM14.8657 14.6625L11.1674 12.36V6.99917H12.8341V11.4367L15.7507 13.2492L14.8657 14.6625ZM21.9999 3.66667V7.83333C21.9999 8.75417 21.2541 9.5 20.3332 9.5H16.1666V7.83333H19.1966C17.4249 4.77417 13.9316 3.10083 10.2791 3.84083C6.9799 4.50917 4.36323 7.21167 3.7924 10.53C2.89156 15.7708 6.9224 20.3333 11.9991 20.3333C12.3224 20.3333 12.6491 20.315 12.9716 20.2775L13.1632 21.9325C12.7774 21.9775 12.3857 22 11.9991 22C5.9324 22 1.1099 16.5683 2.13906 10.3125C2.78823 6.36583 5.83156 3.115 9.73656 2.25C13.9766 1.31083 18.0882 3.0825 20.3332 6.4775V3.66583H21.9999V3.66667ZM15.8499 19.3925L16.6216 20.87C16.0841 21.1508 15.5191 21.3825 14.9416 21.56L14.4516 19.9667C14.9316 19.8192 15.4024 19.6267 15.8499 19.3925ZM20.3332 12H21.9999C21.9999 12.6067 21.9449 13.215 21.8366 13.8075L20.1974 13.5083C20.2874 13.0133 20.3332 12.5067 20.3332 12ZM18.2266 17.5383L19.4716 18.6467C19.0691 19.0992 18.6224 19.5167 18.1466 19.8875L17.1224 18.5725C17.5191 18.2642 17.8907 17.9158 18.2266 17.5383ZM19.7916 14.9617L21.3491 15.5558C21.1349 16.1175 20.8666 16.6667 20.5516 17.1867L19.1257 16.3225C19.3891 15.8883 19.6132 15.4308 19.7916 14.9617Z"/></svg>',
      borderColor: 'var(--orange)',
      btnClass: 'tab-warning',
    },
    {
      label: 'Declined Leave',
      icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M16 2H8C6.35 2 5 3.35 5 5V17H19V5C19 3.35 17.65 2 16 2ZM15.71 12.29L14.3 13.7L12.01 11.41L9.72 13.7L8.31 12.29L10.6 10L8.31 7.71L9.72 6.3L12.01 8.59L14.3 6.3L15.71 7.71L13.42 10L15.71 12.29ZM24 15V22H0V15C0 13.35 1.35 12 3 12V19H21V12C22.65 12 24 13.35 24 15Z"/></svg>',
      borderColor: 'var(--red)',
      btnClass: 'tab-red',
    },
    {
      label: 'Approved Leave',
      icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M22.4901 10.6813L18.6244 3.44279C18.1499 2.55275 17.228 2 16.2189 2H7.62121C6.6148 2 5.69385 2.55093 5.21746 3.43825L1.33274 10.6804C0.889086 11.5086 0.889086 12.4977 1.33274 13.3269L5.21565 20.5618C5.69112 21.4491 6.61207 22 7.61939 22H16.2171C17.2262 22 18.1481 21.4472 18.6226 20.5572L22.4882 13.3187C22.9292 12.4932 22.9292 11.5068 22.4882 10.6813H22.4901ZM11.8278 15.1088C11.4768 15.4606 11.0132 15.6361 10.5486 15.6361C10.084 15.6361 9.61676 15.4588 9.26129 15.1042L6.73208 12.6532L7.99759 11.3468L10.5368 13.8078L15.8179 8.62485L17.0944 9.92036L11.8278 15.1088Z"/></svg>',
      borderColor: 'var(--green)',
      btnClass: 'tab-green',
    },
  ];

  const additionalButtons = (
    <>
      <button className="btn btn-white btn-nb btn-medium">
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M1.98081 13.375C1.60194 13.375 1.28125 13.2438 1.01875 12.9813C0.75625 12.7188 0.625 12.3981 0.625 12.0192V1.98081C0.625 1.60194 0.75625 1.28125 1.01875 1.01875C1.28125 0.75625 1.60194 0.625 1.98081 0.625H6.14894C6.30856 0.625 6.44225 0.678875 6.55 0.786625C6.65762 0.89425 6.71144 1.02787 6.71144 1.1875C6.71144 1.34712 6.65762 1.48075 6.55 1.58838C6.44225 1.69613 6.30856 1.75 6.14894 1.75H1.98081C1.92306 1.75 1.87019 1.77406 1.82219 1.82219C1.77406 1.87019 1.75 1.92306 1.75 1.98081V12.0192C1.75 12.0769 1.77406 12.1298 1.82219 12.1778C1.87019 12.2259 1.92306 12.25 1.98081 12.25H12.0192C12.0769 12.25 12.1298 12.2259 12.1778 12.1778C12.2259 12.1298 12.25 12.0769 12.25 12.0192V7.85106C12.25 7.69144 12.3039 7.55775 12.4116 7.45C12.5192 7.34237 12.6529 7.28856 12.8125 7.28856C12.9721 7.28856 13.1058 7.34237 13.2134 7.45C13.3211 7.55775 13.375 7.69144 13.375 7.85106V12.0192C13.375 12.3981 13.2438 12.7188 12.9813 12.9813C12.7188 13.2438 12.3981 13.375 12.0192 13.375H1.98081ZM12.25 2.54031L5.68469 9.10581C5.58081 9.20956 5.45025 9.26269 5.293 9.26519C5.13587 9.26756 5.00294 9.21444 4.89419 9.10581C4.78556 8.99706 4.73125 8.86531 4.73125 8.71056C4.73125 8.55581 4.78556 8.42406 4.89419 8.31531L11.4597 1.75H9.0625C8.90287 1.75 8.76925 1.69613 8.66162 1.58838C8.55387 1.48075 8.5 1.34712 8.5 1.1875C8.5 1.02787 8.55387 0.89425 8.66162 0.786625C8.76925 0.678875 8.90287 0.625 9.0625 0.625H12.697C12.8904 0.625 13.0517 0.689687 13.1809 0.819062C13.3103 0.948312 13.375 1.10962 13.375 1.303V4.9375C13.375 5.09712 13.3211 5.23075 13.2134 5.33837C13.1058 5.44612 12.9721 5.5 12.8125 5.5C12.6529 5.5 12.5192 5.44612 12.4116 5.33837C12.3039 5.23075 12.25 5.09712 12.25 4.9375V2.54031Z"></path>
        </svg>
        <span>Help With Leave</span>
      </button>
      <button onClick={handleLocationClick} className="btn btn-dark btn-medium">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="currentColor"
        >
          <path d="M2.2483 0.652073C3.17551 0.322442 4.25062 0.528685 4.99277 1.27083C5.83565 2.11369 5.98731 3.386 5.44771 4.38341L13.5 12.4366L12.4367 13.5L4.38411 5.44733C3.3866 5.98734 2.11389 5.83582 1.27084 4.99275C0.528483 4.2504 0.322321 3.17489 0.652353 2.2475L2.33424 3.92935C2.77473 4.36982 3.48888 4.36982 3.92935 3.92935C4.36984 3.48887 4.36984 2.77471 3.92935 2.33425L2.2483 0.652073ZM10.044 2.06839L12.4367 0.739138L13.5 1.80253L12.1708 4.1952L10.8414 4.46105L9.24641 6.05613L8.18296 4.99275L9.77808 3.39764L10.044 2.06839ZM4.99277 8.18297L6.05619 9.24642L2.06839 13.2342C1.77474 13.5278 1.29863 13.5278 1.00498 13.2342C0.73231 12.9614 0.71284 12.5315 0.946553 12.2363L1.00498 12.1708L4.99277 8.18297Z" />
        </svg>
        <span>Leave Tools</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="13"
          height="8"
          viewBox="0 0 13 8"
          fill="currentColor"
        >
          <path d="M6.36391 5.06061L11.3137 0.110886L12.7279 1.5251L6.36391 7.88911L0 1.5251L1.41421 0.110886L6.36391 5.06061Z" />
        </svg>
      </button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'basic-button',
        }}
        sx={{
          '& .MuiPaper-root': {
            width: '200px',
            borderRadius: '12px',
            marginTop: '10px',
            boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
          },
        }}
      >
        {actions.map((item, index) => (
          <MenuItem
            key={index}
            onClick={() => {
              handleClose();
            }}
            sx={{
              textAlign: 'center',
              transition: '0.3s',
              '&:hover': {
                color: '#01ADEF',
                backgroundColor: 'rgba(1, 173, 239, 0.1)',
              },
            }}
          >
            <span className="py-1" onClick={() => item.action()}>
              {item.text}
            </span>
          </MenuItem>
        ))}
      </Menu>
    </>
  );

  return (
    <>
      <TableTitle
        title="Leave Requests"
        subtitle="Manage and Approve Leave"
        buttonText="Add Leave"
        handleAdd={() => {}}
        showMainButton={false}
        additionalButtons={additionalButtons}
      />
      <div className="inner-page-container">
        {leavePermission.isView ? (
          <>
            <div className="time-attendance-tab-list-container">
              <div
                className="time-attendance-tab-list flex"
                style={{ borderColor: tabs[selectedTab].borderColor }}
              >
                {tabs.map((tab, index) => (
                  <button
                    key={index}
                    className={`time-attendance-tab-btn ${tab.btnClass} ${
                      selectedTab === index ? 'active' : ''
                    }`}
                    onClick={() => {
                      setSelectedTab(index);
                      resetCustomDate();
                      setSelectedFilters({}); // Reset filters when switching tabs
                    }}
                  >
                    <span
                      className="time-attendance-tab-icon"
                      dangerouslySetInnerHTML={{ __html: tab.icon }}
                    />
                    <span className="time-attendance-tab-title">
                      {tab.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            {selectedTab === 0 && (
              <PendingLeaveTable
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
              />
            )}
            {selectedTab === 1 && (
              <DeclineLeaveTable
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
              />
            )}
            {selectedTab === 2 && (
              <ApproveLeaveTable
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
              />
            )}
          </>
        ) : (
          <NoAccessContent />
        )}
      </div>
    </>
  );
};
