import { FormHelperText, Grid2 as Grid, TextField } from '@mui/material';
import React, { useEffect, useState } from 'react';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import dayjs from 'dayjs';
import { toast } from 'react-toastify';
import { getUserAI } from '@/lib/auth';
import { useRefetchData } from '../../../../admin-components/admin-store';
import { FieldLimits } from '@/constants/fieldLimits';
import { useBulkActionUnavailabilityStatus } from '@/features/auth/components/time-attendance/unavailability-request/api/bulk-actions-unavailability';

interface DeclineUnavailabilitiesProps {
  open: boolean;
  onClose: () => void;
  SelectedData?: any;
  onCloseSubmitted: () => void;
}

const formatLeaveDate = (dateString: string): string => {
  return dayjs(dateString).format('ddd, D MMM');
};

const DeclineUnavailability: React.FC<DeclineUnavailabilitiesProps> = ({
  open,
  onClose,
  SelectedData,
  onCloseSubmitted,
}) => {
  const [selectedLeaves, setSelectedLeaves] = useState<any[]>([]);
  const [message, setMessage] = useState<string>('');
  const [messageError, setMessageError] = useState<boolean>(false);
  const [notify, setNotify] = useState<boolean>(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState<boolean>(false);
  const admin = getUserAI();
  const { setRefetchData } = useRefetchData();

  useEffect(() => {
    if (!open) return;

    // Set only the selected leaves
    if (SelectedData) {
      setSelectedLeaves([SelectedData]);
    }
  }, [open, SelectedData]);

  const { mutate: performBulkAction, isPending } =
    useBulkActionUnavailabilityStatus({
      mutationConfig: {
        onSuccess: () => {
          toast.success(
            'The unavailability request has been successfully declined.',
          );
          onCloseSubmitted();
          setRefetchData();
          handleClose();
        },
        onError: () => toast.error('Failed to update unavailability status'),
      },
    });

  const handleSave = () => {
    if (!message.trim()) {
      setMessageError(true);

      return;
    }
    try {
      performBulkAction({
        data: {
          tblStaffUnavailabilityIds: selectedLeaves
            .map((leave) => leave.staffUnavailabilityId)
            .join(','), // Convert to comma-separated string
          changeStatus: 'declined', // or 'declined', 'pending'
          declineReason: message,
          modifiedBy: admin?.id, // Replace with actual user ID
          isNotifyByEmail: notify, // Assuming you want to notify by emai
        },
      });
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
      return;
    }
  };
  const handleModalOpen = () => {
    setShowCancelConfirm(true);
  };
  const handleClose = () => {
    setSelectedLeaves([]);
    onClose();
  };
  const handleNotify = () => {
    setNotify(!notify);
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
          setMessageError(false);
          setShowCancelConfirm(false);
        },
        onCheckboxChange: handleNotify,
        checkboxValue: notify,
        checkboxLabel: `${SelectedData?.firstName} ${SelectedData?.lastName} Test by email that their request has been declined`,
        children: (
          <>
            {' '}
            <div className="form-container">
              <h5 className="inner-form-title">
                Reason for declining <span style={{ color: 'red' }}>*</span>
              </h5>
              <div className="form-group">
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
                        maxLength: FieldLimits.reasonForDeclining,
                      },
                    },
                  }}
                  variant="outlined"
                  InputProps={{}}
                />

                <FormHelperText sx={{ marginLeft: 0 }} error={messageError}>
                  {messageError ? 'Please provide a reason for declining.' : ''}
                </FormHelperText>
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
                    leave.startDate !== leave.endDate
                      ? ` – ${formatLeaveDate(leave.endDate)}`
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

export default DeclineUnavailability;
