import { FormHelperText, Grid, TextField } from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import ApprovedIcon from '@/assets/approveIcon.svg';
import EditIcon from '@/assets/blueEdit.svg';
import markJohn from '@/assets/markJohn.png';
import PendingIcon from '@/assets/pending-leave.svg';
import DeclinedIcon from '@/assets/unavailability-request-icons/declineRequest.svg';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { FieldLimits } from '@/constants/fieldLimits';
import { getUserAI } from '@/lib/auth';
import {
  Calendarevents,
  StaffUnavailability,
} from '@/types/unavailability-request-types';

import CalendarEvent from '../components/CalendarEvent';
import UnavailabilityDetails from '../components/UnavailabilityDetails';
import UnavailabilityHistory from '../components/UnavailabilityHistory';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import { useGetCalendarEvents } from '@/features/auth/components/time-attendance/unavailability-request/api/calendar-event';
import { useBulkActionUnavailabilityStatus } from '@/features/auth/components/time-attendance/unavailability-request/api/bulk-actions-unavailability';
import { EditStaffUnavailability } from './EditStaffUnavailability';
import UnavailabilitiesManageDialog from '../ManageUnavailabilitiesDialog';

interface AddUnavailabilityRequestFormProps {
  open: boolean;
  data: StaffUnavailability | null;
  onClose: () => void;
  openTabIndex?: number;
  totalRecords?: number;
}
interface TabItem {
  label: string;
}
export const ViewStaffUnavailability: React.FC<
  AddUnavailabilityRequestFormProps
> = ({ open, onClose, data, openTabIndex = 0, totalRecords = 56 }) => {
  const [tab, setTab] = useState<number>(openTabIndex);
  const [submitting, setSubmitting] = useState(false);
  const [localEventData, setLocalEventData] = useState<Calendarevents[]>([]);
  const [editUnavailabilityOpen, setEditUnavailabilityOpen] = useState(false);
  const { setRefetchData } = useRefetchData();
  const user = getUserAI();
  const [dialogMode, setDialogMode] = useState<string>('');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [SelectedSingleData, setSelectedSingleData] = useState<any>([]);
  const [notify, setNotify] = useState<boolean>(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [messageError, setMessageError] = useState<boolean>(false);
  const handleClose = () => {
    setTab(0);
    setMessage('');
    setShowCancelConfirm(false);

    setEditUnavailabilityOpen(false);
    onClose();
  };

  useEffect(() => {
    if (open) {
      setTab(openTabIndex);
    }
  }, [open, openTabIndex]);

  const handleCloseOutside = () => {
    handleClose();
  };
  function formatDate(start: string): string {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    };
    if (!start) return '';

    const startDate = new Date(start);

    if (isNaN(startDate.getTime())) return '';

    const startStr = startDate.toLocaleDateString('en-US', options);

    return `${startStr}`;
  }
  const queryParams = {
    TblStaffId: data?.staffId,
  };

  const {
    data: fetchedEventData,
    error,
    refetch,
  } = useGetCalendarEvents({
    queryParams,
    queryConfig: {
      onSuccess: () => {},
      onError: () => {},
    } as any,
  });
  //   useEffect(() => {
  //     refetch();
  //   }, []);
  useEffect(() => {
    if (fetchedEventData) {
      setLocalEventData(fetchedEventData?.data?.events || []);
    }
    if (error) {
      setLocalEventData([]);
    }
  }, [fetchedEventData, error]);
  const tabs: TabItem[] = [
    { label: 'Unavailability Details' },
    { label: 'Calendar & Events' },
    { label: 'History' },
  ];

  const handleDialogOpen = (mode: string) => {
    setDialogMode(mode);
    setSelectedSingleData(data);
    setModalOpen(true);
  };
  const { mutate: performBulkAction, isPending } =
    useBulkActionUnavailabilityStatus({
      mutationConfig: {
        onSuccess: () => {
          toast.success(
            'The unavailability request has been successfully declined.',
          );
          setRefetchData();
          handleClose();
        },
        onError: () => toast.error('Failed to update unavailability status'),
      },
    });
  const renderActions = () => {
    if (data?.status.toLowerCase() === 'pending') {
      return [
        {
          label: '',
          icon: EditIcon,
          onClick: () => setEditUnavailabilityOpen(true),
          variant: 'light' as const,
        },
        {
          label: 'Decline',
          onClick: handleModalOpen,
          variant: 'light-red' as const,
        },
        {
          label: 'Approve',
          onClick: () => handleDialogOpen('approve-single-unavailability'),
          variant: 'green' as const,
        },
      ];
    } else if (data?.status.toLowerCase() === 'approved') {
      return [
        {
          label: '',
          icon: EditIcon,
          onClick: () => setEditUnavailabilityOpen(true),
          variant: 'light' as const,
        },
        {
          label: 'Back to Pending',
          onClick: () =>
            handleDialogOpen('reset-to-pending-single-unavailability'),
          variant: 'light' as const,
        },
        {
          label: 'Decline',
          onClick: handleModalOpen,
          variant: 'light-red' as const,
        },
      ];
    } else if (data?.status.toLowerCase() === 'declined') {
      return [
        {
          label: '',
          icon: EditIcon,
          onClick: () => setEditUnavailabilityOpen(true),
          variant: 'light' as const,
        },
        {
          label: 'Back to Pending',
          onClick: () =>
            handleDialogOpen('reset-to-pending-single-unavailability'),
          variant: 'light' as const,
        },
        {
          label: 'Approve',
          onClick: () => handleDialogOpen('approve-single-unavailability'),
          variant: 'green' as const,
        },
      ];
    }
  };
  const handleModalOpen = () => {
    setShowCancelConfirm(true);
  };
  const handleNotify = () => {
    setNotify(!notify);
  };
  const handleSave = () => {
    if (!message.trim()) {
      setMessageError(true);
      return;
    }
    try {
      performBulkAction({
        data: {
          tblStaffUnavailabilityIds: data?.staffUnavailabilityId.toString(),
          // Convert to comma-separated string
          changeStatus: 'declined', // or 'declined', 'pending'
          declineReason: message,
          modifiedBy: user?.id, // Replace with actual user ID
          isNotifyByEmail: notify, // Assuming you want to notify by emai
        },
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message. Please try again.');
      return;
    }
  };
  return (
    <>
      <PrimaryOffCanvas
        open={open}
        prevNextButton={true}
        onClose={handleCloseOutside}
        title={`1 Out of ${totalRecords}`}
        width="xl"
        side="right"
        actions={renderActions()}
        bottomModal={{
          open: showCancelConfirm,
          width: 'xl',
          onClose: () => {
            setMessageError(false);
            setShowCancelConfirm(false);
          },
          onCheckboxChange: handleNotify,
          checkboxValue: notify,
          checkboxLabel: `${data?.firstName} ${data?.lastName} by email that their request has been declined`,
          children: (
            <>
              {' '}
              <div className="container h-full pl-0 pr-0  bg-[#F4FCFF] ">
                <Grid container rowSpacing={2}>
                  <Grid sx={{ xs: 12, width: '100%' }}>
                    <p className="mb-2 mt-4 text-start text-xl font-semibold">
                      Reason for declining{' '}
                      <span className="text-red-500">*</span>
                    </p>
                    <div className="mb-8 rounded-2xl border border-[#F3F3F3] bg-white p-8">
                      <TextField
                        placeholder="Enter Text Here"
                        multiline
                        minRows={4}
                        fullWidth
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (e.target.value.trim()) {
                            setMessageError(false);
                          } else {
                            setMessageError(true);
                          }
                        }}
                        error={messageError}
                        slotProps={{
                          input: {
                            inputProps: {
                              maxLength: FieldLimits.reasonForDeclining,
                            },
                          },
                        }}
                        variant="outlined"
                        InputProps={{
                          sx: {
                            borderRadius: '12px',
                          },
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: '10px',
                            '& fieldset': {
                              borderRadius: '10px',
                            },
                            '&:hover fieldset': {
                              borderRadius: '10px',
                            },
                            '&.Mui-focused fieldset': {
                              borderRadius: '10px',
                            },
                          },
                          '& textarea::placeholder': {
                            color: '#222',
                            opacity: 0.5,
                            fontSize: '16px',
                            fontWeight: 400,
                            fontFamily: 'DM Sans',
                            lineHeight: '100%',
                          },
                        }}
                      />
                      <FormHelperText
                        sx={{ marginLeft: 0 }}
                        error={messageError}
                      >
                        {messageError
                          ? 'Please provide a reason for declining.'
                          : ''}
                      </FormHelperText>
                    </div>
                  </Grid>
                </Grid>
              </div>
            </>
          ),
          hideChildren: false,
          actions: [
            {
              label: 'Cancel',
              variant: 'light-dark',
              onClick: () => {
                setMessageError(false);
                setShowCancelConfirm(false);
              },
              disabled: isPending,
            },
            {
              label: isPending ? 'Declining...' : 'Confirm Decline',
              variant: 'danger',
              onClick: handleSave,
              disabled: isPending,
            },
          ],
        }}
      >
        <>
          <>
            <div className="attendance-popup-request-date md:hidden bg-white">
              <p>
                Unavailability Request Created on{' '}
                {formatDate(data?.createdDate ?? '')}
              </p>
            </div>
          </>
          <div className="attendance-popup-header flex flex-wrap bg-white">
            <div className="attendance-popup-user-img">
              <img src={markJohn} alt="User" />
            </div>
            <div className="attendance-popup-user-info">
              <div className="attendance-popup-user-name-status flex flex-col md:flex-row  flex-wrap">
                <h5 className="attendance-popup-user-name">
                  {data?.firstName} {data?.lastName}
                </h5>
                {data?.status.toLowerCase() === 'pending' && (
                  <span className="attendance-popup-request-status request-status-pending">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M18.6091 11.1667H16.1666C15.2457 11.1667 14.4999 10.4208 14.4999 9.5V5.82833C13.2774 5.32917 11.8791 5.17417 10.4141 5.51917C7.90406 6.11 5.92406 8.185 5.4524 10.72C4.66323 14.9642 7.89906 18.6667 11.9999 18.6667C15.6816 18.6667 18.6666 15.6817 18.6666 12C18.6666 11.7175 18.6432 11.44 18.6091 11.1667ZM14.8657 14.6625L11.1674 12.36V6.99917H12.8341V11.4367L15.7507 13.2492L14.8657 14.6625ZM21.9999 3.66667V7.83333C21.9999 8.75417 21.2541 9.5 20.3332 9.5H16.1666V7.83333H19.1966C17.4249 4.77417 13.9316 3.10083 10.2791 3.84083C6.9799 4.50917 4.36323 7.21167 3.7924 10.53C2.89156 15.7708 6.9224 20.3333 11.9991 20.3333C12.3224 20.3333 12.6491 20.315 12.9716 20.2775L13.1632 21.9325C12.7774 21.9775 12.3857 22 11.9991 22C5.9324 22 1.1099 16.5683 2.13906 10.3125C2.78823 6.36583 5.83156 3.115 9.73656 2.25C13.9766 1.31083 18.0882 3.0825 20.3332 6.4775V3.66583H21.9999V3.66667ZM15.8499 19.3925L16.6216 20.87C16.0841 21.1508 15.5191 21.3825 14.9416 21.56L14.4516 19.9667C14.9316 19.8192 15.4024 19.6267 15.8499 19.3925ZM20.3332 12H21.9999C21.9999 12.6067 21.9449 13.215 21.8366 13.8075L20.1974 13.5083C20.2874 13.0133 20.3332 12.5067 20.3332 12ZM18.2266 17.5383L19.4716 18.6467C19.0691 19.0992 18.6224 19.5167 18.1466 19.8875L17.1224 18.5725C17.5191 18.2642 17.8907 17.9158 18.2266 17.5383ZM19.7916 14.9617L21.3491 15.5558C21.1349 16.1175 20.8666 16.6667 20.5516 17.1867L19.1257 16.3225C19.3891 15.8883 19.6132 15.4308 19.7916 14.9617Z"></path>
                    </svg>
                    <span>Pending Request</span>
                  </span>
                )}
                {data?.status.toLowerCase() === 'approved' && (
                  <span className="attendance-popup-request-status request-status-approved">
                    <img src={ApprovedIcon} alt="" />
                    <span>Approved Request</span>
                  </span>
                )}
                {data?.status.toLowerCase() === 'declined' && (
                  <span className="attendance-popup-request-status request-status-declined">
                    <img src={DeclinedIcon} alt="" />
                    <span>Declined Request</span>
                  </span>
                )}
              </div>
            </div>
            <div className="attendance-popup-request-info hidden md:block">
              <p>
                Unavailability Request <br />
                Created on {formatDate(data?.createdDate ?? '')}
              </p>
            </div>
          </div>
          <div className="attendance-popup-tab-container bg-white">
            <div className="inner-tabs-btn-group">
              {tabs ? (
                <div className="inner-tabs-list-container">
                  <div className="inner-tabs-list scrollbar-hide">
                    {tabs.map((tabItem, index) => (
                      <button
                        key={index}
                        className={`inner-tab-btn ${
                          tab === index ? 'active' : ''
                        }`}
                        onClick={() => setTab(index)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          {tabItem.label}
                          {index === 1 && (
                            <div className="events-count">
                              {localEventData.length || 1}
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <h2 className="sub-page-title">No Tabs Available</h2>
              )}
            </div>
          </div>

          {tab === 0 && data && <UnavailabilityDetails data={data} />}
          {tab === 1 && data && <CalendarEvent data={data} />}
          {tab === 2 && data && (
            <UnavailabilityHistory unavailabilityData={data} />
          )}
          {editUnavailabilityOpen && (
            <EditStaffUnavailability
              open={editUnavailabilityOpen}
              onClose={() => setEditUnavailabilityOpen(false)}
              onCloseSubmitted={handleClose}
              data={data}
            />
          )}
          <UnavailabilitiesManageDialog
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            modes={dialogMode}
            singleData={SelectedSingleData}
            onCloseSubmitted={onClose}
          />
        </>
      </PrimaryOffCanvas>
    </>
  );
};
