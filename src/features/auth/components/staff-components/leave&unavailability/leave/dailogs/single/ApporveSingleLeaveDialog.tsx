import { IconButton, Grid } from '@mui/material';
import React, { useEffect, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import dayjs from 'dayjs';
import { toast } from 'react-toastify';
import { getUserAI } from '@/lib/auth';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import { useBulkActionLeaveStatus } from '@/features/auth/components/time-attendance/leave-request/api/bulk-actions-leave';

interface ApproveLeavesProps {
  open: boolean;
  onClose: () => void;
  SelectedData?: any;
  handleViewClose?: () => void;
}

const formatLeaveDate = (dateString: string): string => {
  return dayjs(dateString).format('ddd, D MMM');
};

const ApproveLeave: React.FC<ApproveLeavesProps> = ({
  open,
  onClose,
  SelectedData,
  handleViewClose,
}) => {
  const [selectedLeaves, setSelectedLeaves] = useState<any[]>([]);
  const admin = getUserAI();
  const { setRefetchData } = useRefetchData();

  useEffect(() => {
    if (!open) return;

    if (SelectedData) {
      setSelectedLeaves([SelectedData]);
    }
  }, [open, SelectedData]);

  const { mutate: performBulkAction, isPending } = useBulkActionLeaveStatus({
    mutationConfig: {
      onSuccess: () => {
        toast.success('Leave approved successfully!');
        setRefetchData();
        handleViewClose && handleViewClose();
        handleClose();
      },
      onError: () => toast.error('Failed to update leave status'),
    },
  });

  const handleSave = () => {
    try {
      performBulkAction({
        data: {
          tblLeaveRequestIds: selectedLeaves
            .map((leave) => leave.tblLeaveRequestId)
            .join(','),
          changeStatus: 'approved',
          declineReason: '',
          modifiedBy: admin?.id,
          isNotifyByEmail: true,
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
    onClose();
  };

  return (
    <PrimaryOffCanvas
      title="Are you sure you want to Approve this request?"
      open={open}
      onClose={handleClose}
      width="lg"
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
                <span>
                  {leave.firstName + ' ' + leave.lastName} –{' '}
                  {`(${formatLeaveDate(leave.leaveStartDate)}${
                    leave.leaveStartDate !== leave.leaveEndDate
                      ? ` – ${formatLeaveDate(leave.leaveEndDate)}`
                      : ''
                  })`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PrimaryOffCanvas>
  );
};

export default ApproveLeave;
