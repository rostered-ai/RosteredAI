import CloseIcon from '@mui/icons-material/Close';
import { IconButton, Grid, Checkbox } from '@mui/material';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { getUserAI } from '@/lib/auth';

import { useRefetchData } from '../../../../admin-components/admin-store';
import { useBulkActionLeaveStatus } from '../../api/bulk-actions-leave';

interface ApproveLeavesProps {
  open: boolean;
  onClose: () => void;
  bulkIds?: string[];
  LeavesData?: any[];
}

const formatLeaveDate = (dateString: string): string => {
  return dayjs(dateString).format('ddd, D MMM');
};

const ApproveLeaves: React.FC<ApproveLeavesProps> = ({
  open,
  onClose,
  bulkIds,
  LeavesData = [],
}) => {
  const [selectedLeaves, setSelectedLeaves] = useState<any[]>([]);
  const [isNotificationEnabled, setIsNotificationEnabled] = useState(false);
  const admin = getUserAI();
  const { setRefetchData } = useRefetchData();

  useEffect(() => {
    if (!open) return;

    // Set only the selected leaves
    if (bulkIds?.length && LeavesData?.length) {
      const selected = LeavesData.filter((leave: any) =>
        bulkIds.includes(leave.tblLeaveRequestId),
      );
      setSelectedLeaves(selected);
    }
  }, [open, bulkIds, LeavesData]);

  const { mutate: performBulkAction, isPending } = useBulkActionLeaveStatus({
    mutationConfig: {
      onSuccess: () => {
        toast.success('Selected leaves approved successfully!');
        setRefetchData();
        handleClose();
      },
      onError: () => toast.error('Failed to update leave status'),
    },
  });

  const removeLeave = (id: string) => {
    setSelectedLeaves((prev) =>
      prev.filter((item) => item.tblLeaveRequestId !== id),
    );
  };
  const handleSave = () => {
    try {
      performBulkAction({
        data: {
          tblLeaveRequestIds: selectedLeaves
            .map((leave) => leave.tblLeaveRequestId)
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
      <div className="form-container">
        <div className="form-group">
          <label className="form-label">
            Selected Staff Requests <span style={{ color: 'red' }}>*</span>
          </label>
          <div className="multiple-data-input-group">
            {selectedLeaves.map((leave) => (
              <div
                key={leave.tblLeaveRequestId}
                className="multiple-data-input"
              >
                <span className="">
                  {leave.firstName + ' ' + leave.lastName} –{' '}
                  {`(${formatLeaveDate(leave.leaveStartDate)}${
                    leave.leaveStartDate === leave.leaveEndDate
                      ? ''
                      : ` – ${formatLeaveDate(leave.leaveEndDate)}`
                  })`}
                </span>

                {selectedLeaves.length > 1 && (
                  <button
                    className="multiple-data-input-remove"
                    onClick={() => removeLeave(leave.tblLeaveRequestId)}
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
                      />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="form-group">
          <div className="form-check">
            <label className="MuiFormControlLabel-root">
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
              <span className="MuiFormControlLabel-label">
                Notify All to by email that their request has been Approved
              </span>
            </label>
          </div>
        </div>
      </div>
    </PrimaryOffCanvas>
  );
};

export default ApproveLeaves;
