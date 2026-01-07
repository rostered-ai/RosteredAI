import React, { useEffect, useState } from 'react';
import { z } from 'zod';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import dayjs from 'dayjs';
import { toast } from 'react-toastify';
import { getUserAI } from '@/lib/auth';

import { Grid2 as Grid, TextField } from '@mui/material';
import { FieldLimits } from '@/constants/fieldLimits';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import { useBulkActionLeaveStatus } from '@/features/auth/components/time-attendance/leave-request/api/bulk-actions-leave';

interface DeclineLeavesProps {
  open: boolean;
  onClose: () => void;
  SelectedData?: any;
}

const formatLeaveDate = (dateString: string): string => {
  return dayjs(dateString).format('ddd, D MMM');
};

const declineSchema = z.object({
  message: z.string().trim().min(1, 'Please provide a reason for declining.'),
});

const DeclineLeave: React.FC<DeclineLeavesProps> = ({
  open,
  onClose,
  SelectedData,
}) => {
  const [selectedLeaves, setSelectedLeaves] = useState<any[]>([]);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [message, setMessage] = useState<string>('');
  const [messageError, setMessageError] = useState<string>('');
  const [notify, setNotify] = useState<boolean>(false);
  const admin = getUserAI();
  const { setRefetchData } = useRefetchData();

  useEffect(() => {
    if (!open) return;

    // Set only the selected leaves
    if (SelectedData) {
      setSelectedLeaves([SelectedData]);
    }
  }, [open, SelectedData]);

  const { mutate: performBulkAction, isPending } = useBulkActionLeaveStatus({
    mutationConfig: {
      onSuccess: () => {
        toast.success('Leave declined successfully!');
        setRefetchData();
        handleClose();
      },
      onError: () => toast.error('Failed to update leave status'),
    },
  });
  const handleNotify = () => {
    setNotify(!notify);
  };
  const handleSave = () => {
    const result = declineSchema.safeParse({ message });
    if (!result.success) {
      setMessageError(result.error.errors[0].message);
      return;
    }
    setMessageError('');
    try {
      performBulkAction({
        data: {
          tblLeaveRequestIds: selectedLeaves
            .map((leave) => leave.tblLeaveRequestId)
            .join(','),
          changeStatus: 'declined',
          declineReason: message,
          modifiedBy: admin?.id,
          isNotifyByEmail: notify,
        },
      });
    } catch (error) {
      console.error('Error sending message:', error);
      // You can add a generic error here if needed, but not for validation
      return;
    }
  };
  const handleModalOpen = () => {
    setShowCancelConfirm(true);
  };
  const handleClose = () => {
    setShowCancelConfirm(false);
    setSelectedLeaves([]);
    onClose();
  };

  return (
    <PrimaryOffCanvas
      title="Are you sure you want to Decline this request?"
      open={open}
      onClose={onClose}
      width="xl"
      actions={[
        {
          label: 'No, Cancel',
          onClick: onClose,
          variant: 'none',
          disabled: isPending,
        },
        {
          label: isPending ? 'Declining...' : 'Yes, Decline it',
          onClick: handleModalOpen,
          variant: 'danger',
          disabled: isPending,
        },
      ]}
      bottomModal={{
        width: 'xl',
        open: showCancelConfirm,
        onClose: () => {
          setMessageError('');
          setShowCancelConfirm(false);
          setMessage('');
        },
        onCheckboxChange: handleNotify,
        checkboxValue: notify,
        checkboxLabel: `${SelectedData?.firstName} ${SelectedData?.lastName} by email that their request has been declined`,
        children: (
          <>
            <div className="form-container">
              <h5 className="inner-form-title">
                Reason for declining <span style={{ color: 'red' }}>*</span>
              </h5>
              <div className="form-group">
                <TextField
                  placeholder="Enter Text Here"
                  multiline
                  minRows={4}
                  fullWidth
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (messageError) setMessageError('');
                  }}
                  slotProps={{
                    input: {
                      inputProps: {
                        maxLength: FieldLimits.reasonForDeclining,
                      },
                    },
                  }}
                  error={!!messageError}
                  helperText={messageError}
                  variant="outlined"
                />
              </div>
            </div>
          </>
        ),
        hideChildren: false,
        actions: [
          {
            label: 'Cancel',
            variant: 'light-dark',
            onClick: () => {
              setMessageError('');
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
      <div className="form-container">
        <div className="form-group">
          <label className="form-label">
            Selected Staff Requests <span className="text-red-500">*</span>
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

export default DeclineLeave;
