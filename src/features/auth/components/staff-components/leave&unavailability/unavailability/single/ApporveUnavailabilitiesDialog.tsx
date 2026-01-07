import React, { useEffect, useState } from 'react';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import dayjs from 'dayjs';
import { toast } from 'react-toastify';
import { getUserAI } from '@/lib/auth';
import { useRefetchData } from '../../../../admin-components/admin-store';
import { useBulkActionUnavailabilityStatus } from '@/features/auth/components/time-attendance/unavailability-request/api/bulk-actions-unavailability';

interface ApproveUnavailabilitiesProps {
  open: boolean;
  onClose: () => void;
  SelectedData?: any;
  onCloseSubmitted: () => void;
}

const formatLeaveDate = (dateString: string): string => {
  return dayjs(dateString).format('ddd, D MMM');
};

const ApproveUnavailability: React.FC<ApproveUnavailabilitiesProps> = ({
  open,
  onClose,
  SelectedData,
  onCloseSubmitted,
}) => {
  const [selectedLeaves, setSelectedLeaves] = useState<any[]>([]);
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
            'The unavailability request has been successfully approved.',
          );
          setRefetchData();
          onCloseSubmitted();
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
          changeStatus: 'approved', // or 'declined', 'pending'
          declineReason: '', // Assuming you want to send a message
          modifiedBy: admin?.id, // Replace with actual user ID
          isNotifyByEmail: true, // Assuming you want to notify by emai
        },
      });
    } catch (error) {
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
          <label className="form-label">Selected Staff Requests <span style={{ color: "red" }}>*</span></label>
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
              </div>
            ))}
          </div>
        </div>
      </div>
    </PrimaryOffCanvas>
  );
};

export default ApproveUnavailability;
