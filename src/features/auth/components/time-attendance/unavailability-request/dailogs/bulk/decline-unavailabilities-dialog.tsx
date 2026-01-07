import { TextField, IconButton, Grid2 as Grid, Checkbox } from '@mui/material';
import React, { useEffect, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import dayjs from 'dayjs';
import { toast } from 'react-toastify';
import { getUserAI } from '@/lib/auth';
import { useRefetchData } from '../../../../admin-components/admin-store';
import { useBulkActionUnavailabilityStatus } from '../../api/bulk-actions-unavailability';
import { FieldLimits } from '@/constants/fieldLimits';

interface DeclineUnavailabilitiesProps {
  open: boolean;
  onClose: () => void;
  bulkIds?: string[];
  unAvailabilitiesData?: any[];
}

const formatLeaveDate = (dateString: string): string => {
  return dayjs(dateString).format('ddd, D MMM');
};

const DeclineUnavailabilities: React.FC<DeclineUnavailabilitiesProps> = ({
  open,
  onClose,
  bulkIds,
  unAvailabilitiesData = [],
}) => {
  const [selectedLeaves, setSelectedLeaves] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [messageError, setMessageError] = useState(false);

  const [isNotificationEnabled, setIsNotificationEnabled] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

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

  const removeLeave = (id: string) => {
    setSelectedLeaves((prev) =>
      prev.filter((item) => item.staffUnavailabilityId !== id),
    );
  };

  const { mutate: performBulkAction, isPending } =
    useBulkActionUnavailabilityStatus({
      mutationConfig: {
        onSuccess: () => {
          toast.success(
            'Selected unavailability requests declined successfully!',
          );
          setRefetchData();
          handleClose();
        },
        onError: () => toast.error('Failed to update unavailability status'),
      },
    });

  const handleSave = () => {
    if (!message.trim()) {
      setMessageError(true);
      toast.error('Please provide a reason for declining.');
      return;
    }
    try {
      performBulkAction({
        data: {
          tblStaffUnavailabilityIds: selectedLeaves
            .map((leave) => leave.staffUnavailabilityId)
            .join(','), // Convert to comma-separated string
          changeStatus: 'declined', // or 'declined', 'pending'
          declineReason: message.trim(),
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
    setShowCancelConfirm(false);
    setMessageError(false);
    setIsNotificationEnabled(false);
    setSelectedLeaves([]);
    setMessage('');
    onClose();
  };
  const handleCancel = () => {
    setShowCancelConfirm(true);
  };

  const handleModalOpen = () => {
    if (!message.trim()) {
      setMessageError(true);
      toast.error('Please provide a reason for declining.');
      return;
    }
    setShowCancelConfirm(true);
  };

  return (
    <PrimaryOffCanvas
      title="Decline Requests For Selected Staff"
      open={open}
      onClose={onClose}
      width="xl"
      actions={[
        {
          label: 'Cancel',
          onClick: onClose,
          variant: 'dark',
          disabled: isPending,
        },
        {
          label: isPending ? 'Declining...' : 'Decline All Requests',
          onClick: handleModalOpen,
          variant: 'danger',
          disabled: isPending,
        },
      ]}
      bottomModal={{
        open: showCancelConfirm,
        onClose: () => setShowCancelConfirm(false),
        title: 'Are you sure you want to Decline all Requests?',
        children: <></>,
        hideChildren: true,
        actions: [
          {
            label: 'Cancel',
            variant: 'light-dark',
            onClick: () => setShowCancelConfirm(false),
            disabled: isPending,
          },
          {
            label: isPending ? 'Declining...' : 'Yes Decline it',
            variant: 'danger',
            onClick: handleSave,
            disabled: isPending,
          },
        ],
      }}
    >
      {/* <div className="container h-full  bg-[#F4FCFF] pt-4">
        <Grid container rowSpacing={2}>
          <Grid sx={{ xs: 12, width: '100%' }}>
            <label className="form-label mb-2 text-start">
              Selected Staff Requests <span className="text-red-500">*</span>
            </label>
            <div className="border rounded-xl p-3 bg-white  border-[#BBBBBB]">
              <div className="flex flex-wrap gap-3">
                {selectedLeaves.map((leave) => (
                  <div
                    key={leave.staffUnavailabilityId}
                    className="flex items-center gap-1 bg-[#F8F8F8] rounded-lg px-3 py-1 text-sm text-[#01ADEF] shadow-sm"
                  >
                    <span className="font-normal text-base leading-none font-dm-sans capitalize">
                      {leave.firstName + ' ' + leave.lastName} –{' '}
                      {`(${formatLeaveDate(leave.startDate)}${
                        leave.startDate !== leave.endDate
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

          <Grid sx={{ xs: 12, width: '100%' }}>
            <label className="form-label mt-4 mb-2 text-start">
              Reason for declining <span className="text-red-500">*</span>
            </label>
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
              helperText={
                messageError ? 'Please provide a reason for declining.' : ''
              }
              variant="outlined"
              InputProps={{
                sx: {
                  borderRadius: '12px',
                },
              }}
              sx={{
                bgcolor: '#FFFFFF',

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
          </Grid>

          <Grid sx={{ xs: 12 }}>
            <div className="flex items-center -ml-2">
              <label className="flex items-center cursor-pointer">
                <Checkbox
                  id="notifyCheckbox"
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
                <span className="text-base font-normal leading-none font-dm-sans">
                  Notify all by email that their request has been declined
                </span>
              </label>
            </div>
          </Grid>
        </Grid>
      </div> */}

      <div className="form-container">
        <div className="form-group">
          <label className="form-label">
            Selected Staff Requests <span className="text-red-500">*</span>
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
          <label className="form-label" htmlFor="decline-reason">
            Reason for declining <span style={{ color: 'red' }}>*</span>
          </label>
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
            helperText={
              messageError ? 'Please provide a reason for declining.' : ''
            }
            variant="outlined"
          />
        </div>
        <div className="form-group">
          <div className="form-check">
            <label className="MuiFormControlLabel-root">
              <Checkbox
                id="notifyCheckbox"
                color="primary"
                checked={isNotificationEnabled}
                onChange={(e) => setIsNotificationEnabled(e.target.checked)}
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
                Notify all by email that their request has been declined
              </span>
            </label>
          </div>
        </div>
      </div>
    </PrimaryOffCanvas>
  );
};

export default DeclineUnavailabilities;
