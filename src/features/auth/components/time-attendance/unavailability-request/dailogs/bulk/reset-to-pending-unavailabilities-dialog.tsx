import { IconButton, Grid2 as Grid } from '@mui/material';
import React, { useEffect, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import dayjs from 'dayjs';
import { toast } from 'react-toastify';
import { useBulkActionUnavailabilityStatus } from '../../api/bulk-actions-unavailability';
import { getUserAI } from '@/lib/auth';
import { useRefetchData } from '../../../../admin-components/admin-store';

interface BackToPendingUnavailabilitiesProps {
  open: boolean;
  onClose: () => void;
  bulkIds?: string[];
  unAvailabilitiesData?: any[];
}

const formatLeaveDate = (dateString: string): string => {
  return dayjs(dateString).format('ddd, D MMM');
};

const BackToPendingUnavailabilities: React.FC<
  BackToPendingUnavailabilitiesProps
> = ({ open, onClose, bulkIds, unAvailabilitiesData = [] }) => {
  const [selectedLeaves, setSelectedLeaves] = useState<any[]>([]);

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
            'Selected unavailability requests moved back to pending state successfully.',
          );
          setRefetchData();
          handleClose();
        },
        onError: () => toast.error('Failed to update unavailability status'),
      },
    });

  const handleSave = () => {
    try {
      performBulkAction({
        data: {
          tblStaffUnavailabilityIds: selectedLeaves
            .map((leave) => leave.staffUnavailabilityId)
            .join(','), // Convert to comma-separated string
          changeStatus: 'pending', // or 'declined', 'pending'
          declineReason: '',
          modifiedBy: admin?.id, // Replace with actual user ID
          isNotifyByEmail: false, // Assuming you want to notify by emai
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
      title="Are you sure you want to move the selected requests back to Pending?"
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
          label: isPending ? 'Moving...' : 'Yes, Move it',
          onClick: handleSave,
          variant: 'primary',
          disabled: isPending,
        },
      ]}
    >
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
                  {`(${formatLeaveDate(leave.startDate)}${leave.startDate !== leave.endDate
                    ? ` – ${formatLeaveDate(leave.endDate)}`
                    : ''
                    })`}
                </span>

                {selectedLeaves.length > 1 && (
                  <button className='multiple-data-input-remove'
                    onClick={() => removeLeave(leave.staffUnavailabilityId)}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M4.23202 5.00001L0 0.767998L0.767999 0L5.00001 4.23197L9.23201 0L10 0.767998L5.768 5.00001L10 9.23195L9.23201 10L5.00001 5.76801L0.767999 10L0 9.23195L4.23202 5.00001Z" fill="#FF204E"></path></svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </PrimaryOffCanvas>
  );
};

export default BackToPendingUnavailabilities;
