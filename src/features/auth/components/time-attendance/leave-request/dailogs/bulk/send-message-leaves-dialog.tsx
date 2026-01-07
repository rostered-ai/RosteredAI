import CloseIcon from '@mui/icons-material/Close';
import { TextField, IconButton, Grid } from '@mui/material';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { FieldLimits } from '@/constants/fieldLimits';
import { getUserAI } from '@/lib/auth';

import { useRefetchData } from '../../../../admin-components/admin-store';
import { useBulkSendMessagesLeave } from '../../api/bulk-actions-send-message-leave';

interface SendMessagesLeavesProps {
  open: boolean;
  onClose: () => void;
  bulkIds?: string[];
  LeavesData?: any[];
}

const formatLeaveDate = (dateString: string): string => {
  return dayjs(dateString).format('ddd, D MMM');
};

const SendMessagesLeaves: React.FC<SendMessagesLeavesProps> = ({
  open,
  onClose,
  bulkIds,
  LeavesData = [],
}) => {
  const [selectedLeaves, setSelectedLeaves] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [messageError, setMessageError] = useState(false);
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

  const { mutate: performBulkAction, isPending } = useBulkSendMessagesLeave({
    mutationConfig: {
      onSuccess: () => {
        toast.success(
          'Message sent successfully to all selected leave requests.!',
        );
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
    if (!message.trim()) {
      setMessageError(true);
      toast.error('Please provide a message.');
      return;
    }

    try {
      performBulkAction({
        data: {
          tblLeaveRequestIds: selectedLeaves
            .map((leave) => leave.tblLeaveRequestId)
            .join(','), // Convert to comma-separated string
          message: message.trim(),
          modifiedBy: admin?.id, // Replace with actual user ID
        },
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message. Please try again.');
      return;
    }
  };

  const handleClose = () => {
    setMessageError(false);
    setMessage('');
    setSelectedLeaves([]);
    onClose();
  };

  return (
    <PrimaryOffCanvas
      title="Send Message to Selected Requests"
      open={open}
      onClose={handleClose}
      width="xl"
      actions={[
        {
          label: 'Cancel',
          onClick: handleClose,
          variant: 'dark',
          disabled: isPending,
        },
        {
          label: isPending ? 'Sending...' : 'Send Message All',
          onClick: handleSave,
          variant: 'primary',
          disabled: isPending,
        },
      ]}
    >
      <div className="form-container">
        <div className="form-group">
          <label className="form-label">
            Send To <span style={{ color: "red" }}>*</span>
          </label>
          <div className="multiple-data-input-group">
            {selectedLeaves.map((leave) => (
              <div
                key={leave.tblLeaveRequestId}
                className="multiple-data-input"
              >
                <span>
                  {leave.firstName + ' ' + leave.lastName} –{' '}
                  {`(${formatLeaveDate(leave.leaveStartDate)}${leave.leaveStartDate !== leave.leaveEndDate
                    ? ` – ${formatLeaveDate(leave.leaveEndDate)}`
                    : ''
                    })`}
                </span>

                {selectedLeaves.length > 1 && (
                  <button className='multiple-data-input-remove' onClick={() => removeLeave(leave.tblLeaveRequestId)}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M4.23202 5.00001L0 0.767998L0.767999 0L5.00001 4.23197L9.23201 0L10 0.767998L5.768 5.00001L10 9.23195L9.23201 10L5.00001 5.76801L0.767999 10L0 9.23195L4.23202 5.00001Z" fill="#FF204E" /></svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Enter Message <span style={{ color: "red" }}>*</span></label>
          <TextField
            placeholder="Enter Text Here"
            multiline
            minRows={3}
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
                  maxLength: FieldLimits.message,
                },
              },
            }}
            helperText={messageError ? 'Please enter a message.' : ''}
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '10px',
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
        </div>
      </div>
    </PrimaryOffCanvas>
  );
};

export default SendMessagesLeaves;
