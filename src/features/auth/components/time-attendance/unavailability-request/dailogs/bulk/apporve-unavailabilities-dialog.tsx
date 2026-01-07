import CloseIcon from '@mui/icons-material/Close';
import { TextField, IconButton, Grid2 as Grid, Checkbox } from '@mui/material';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { getAdminAI, getUserAI } from '@/lib/auth';

import { useRefetchData } from '../../../../admin-components/admin-store';
import { useBulkActionUnavailabilityStatus } from '../../api/bulk-actions-unavailability';

interface ApproveUnavailabilitiesProps {
  open: boolean;
  onClose: () => void;
  bulkIds?: string[];
  unAvailabilitiesData?: any[];
}

const formatLeaveDate = (dateString: string): string => {
  return dayjs(dateString).format('ddd, D MMM');
};

const ApproveUnavailabilities: React.FC<ApproveUnavailabilitiesProps> = ({
  open,
  onClose,
  bulkIds,
  unAvailabilitiesData = [],
}) => {
  const [selectedLeaves, setSelectedLeaves] = useState<any[]>([]);
  const [isNotificationEnabled, setIsNotificationEnabled] = useState(false);
  const admin = getUserAI();
  const { setRefetchData } = useRefetchData();

  useEffect(() => {
    if (!open) return;

    // Set only the selected leaves
    if (bulkIds?.length && unAvailabilitiesData?.length) {
      const selected = unAvailabilitiesData.filter((leave: any) =>
        bulkIds.includes(leave.staffUnavailabilityId),
      );
      setSelectedLeaves(selected);
    }
  }, [open, bulkIds, unAvailabilitiesData]);

  const { mutate: performBulkAction, isPending } =
    useBulkActionUnavailabilityStatus({
      mutationConfig: {
        onSuccess: () => {
          toast.success(
            'Selected unavailability requests approved successfully!',
          );
          setRefetchData();
          handleClose();
        },
        onError: () => toast.error('Failed to update unavailability status'),
      },
    });

  const removeLeave = (id: string) => {
    setSelectedLeaves((prev) =>
      prev.filter((item) => item.staffUnavailabilityId !== id),
    );
  };
  const handleSave = () => {
    try {
      performBulkAction({
        data: {
          tblStaffUnavailabilityIds: selectedLeaves
            .map((leave) => leave.staffUnavailabilityId)
            .join(','), // Convert to comma-separated string
          changeStatus: 'approved', // or 'declined', 'pending'
          declineReason: '', // Assuming you want to send a message
          modifiedBy: admin?.id, // Replace with actual user ID
          isNotifyByEmail: isNotificationEnabled, // Assuming you want to notify by emai
        },
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message. Please try again.');
      return;
    }
  };

  const handleClose = () => {
    setSelectedLeaves([]);
    setIsNotificationEnabled(false);
    onClose();
  };

  return (
    <PrimaryOffCanvas
      title="Are you sure you want to approve the selected requests?"
      open={open}
      onClose={handleClose}
      width="xl"
      actions={[
        {
          label: 'No, Cancel',
          onClick: handleClose,
          variant: 'none',
          disabled: isPending,
        },
        {
          label: isPending ? 'Approving...' : 'Yes, Approve it',
          onClick: handleSave,
          variant: 'green',
          disabled: isPending,
        },
      ]}
    >
      {/* <div className="form-container">
        <Grid container rowSpacing={2}>
          <Grid sx={{ xs: 12, width: '100%' }}>
            <label className="form-label mb-2 text-start">
              Selected Staff Requests <span className="text-red-500">*</span>
            </label>
            <div className="rounded-xl border border-[#BBBBBB] bg-white  p-3">
              <div className="flex flex-wrap gap-3">
                {selectedLeaves.map((leave) => (
                  <div
                    key={leave.staffUnavailabilityId}
                    className="flex items-center gap-1 rounded-lg bg-[#F8F8F8] px-3 py-1 text-sm text-[#01ADEF] shadow-sm"
                  >
                    <span className="font-dm-sans text-base font-normal capitalize leading-none">
                      {leave.firstName + ' ' + leave.lastName} –{' '}
                      {`(${formatLeaveDate(leave.startDate)}${leave.startDate !== leave.endDate
                        ? ` – ${formatLeaveDate(leave.endDate)}`
                        : ''
                        })`}
                    </span>

                    {selectedLeaves.length > 1 && (
                      <IconButton
                        size="small"
                        onClick={() => removeLeave(leave.staffUnavailabilityId)}
                      >
                        <CloseIcon fontSize="small" sx={{ color: '#FF204E' }} />
                      </IconButton>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Grid>

          <Grid sx={{ xs: 12 }}>
            <div className="-ml-2 flex items-center">
              <label className="flex cursor-pointer items-center ">
                <Checkbox
                  color="primary"
                  checked={isNotificationEnabled}
                  onChange={(e) => setIsNotificationEnabled(e.target.checked)}
                  sx={{
                    '& .MuiSvgIcon-root': {
                      display: 'none',
                    },
                    '&::after': {
                      content: '""',
                      display: 'block',
                      // width: '18px',
                      // height: '18px',
                      borderRadius: '4px',
                    },
                  }}
                  icon={
                    <img
                      src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                      alt="unchecked"
                      style={{ width: 20, height: 20 }}
                    />
                  }
                  checkedIcon={
                    <img
                      src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                      alt="checked"
                      style={{ width: 20, height: 20 }}
                    />
                  }
                />
                <span className="font-dm-sans text-center text-base font-normal leading-none">
                  Notify All to by email that their request has been Approved
                </span>
              </label>
            </div>
          </Grid>
        </Grid>
      </div> */}
      <div className="form-container">
        <div className="form-group">
          <label className="form-label">
            Selected Staff Requests <span style={{ color: 'red' }}>*</span>
          </label>
          <div className="multiple-data-input-group">
            {selectedLeaves.map((leave) => (
              <div
                key={leave.staffUnavailabilityId}
                className="multiple-data-input"
              >
                <span>
                  {leave.firstName + ' ' + leave.lastName} –{' '}
                  {`(${formatLeaveDate(leave.startDate)}${
                    leave.startDate === leave.endDate
                      ? ''
                      : ` – ${formatLeaveDate(leave.endDate)}`
                  })`}
                </span>

                {selectedLeaves.length > 1 && (
                  <button
                    className="multiple-data-input-remove"
                    onClick={() => removeLeave(leave.staffUnavailabilityId)}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="10"
                      height="10"
                      viewBox="0 0 10 10"
                      fill="none"
                    >
                      <path
                        d="M4.23202 5.00001L0 0.767998L0.767999 0L5.00001 4.23197L9.23201 0L10 0.767998L5.768 5.00001L10 9.23195L9.23201 10L5.00001 5.76801L0.767999 10L0 9.23195L4.23202 5.00001Z"
                        fill="#FF204E"
                      ></path>
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            <Checkbox
              color="primary"
              checked={isNotificationEnabled}
              onChange={(e) => setIsNotificationEnabled(e.target.checked)}
              sx={{
                '& .MuiSvgIcon-root': {
                  display: 'none',
                },
                '&::after': {
                  content: '""',
                  display: 'block',
                  // width: '18px',
                  // height: '18px',
                  borderRadius: '4px',
                },
              }}
              icon={
                <img
                  src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                  alt="unchecked"
                  style={{ width: 20, height: 20 }}
                />
              }
              checkedIcon={
                <img
                  src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                  alt="checked"
                  style={{ width: 20, height: 20 }}
                />
              }
            />
            <span className="font-dm-sans text-center text-base font-normal leading-none">
              Notify All to by email that their request has been Approved
            </span>
          </label>
        </div>
      </div>
    </PrimaryOffCanvas>
  );
};

export default ApproveUnavailabilities;
