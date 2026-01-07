import { TextField } from '@mui/material';
import React, { useState } from 'react';

// eslint-disable-next-line import/order
import { toast } from 'react-toastify';
import { getStaffAI } from '@/lib/auth';
import { getData } from '@/services/apiservices';
import DeleteQualificationIcon from '@/assets/system-settings/delete-qualification-icon.svg';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import WithdrawDialog from '@/features/auth/components/contract/onboardingProcess/dialogs/withdraw-dialog';

interface CommonDialogProps {
  open: boolean;
  onClose: () => void;
  qualificationId: string;
  staffDetails?: any;
}

const DeleteStaffQualificationDialog: React.FC<CommonDialogProps> = ({
  open,
  onClose,
  qualificationId,
  staffDetails,
}) => {
  const { setRefetchData } = useRefetchData();
  const [loading, setLoading] = useState(false);
  const staff = getStaffAI();

  const handleDelete = async () => {
    try {
      setLoading(true);
      await getData(
        'staff',
        `delete-staff-qualification-details?staffQualificationDetailsId=${qualificationId}&modifiedBy=${staff?.id ?? staffDetails?.tblUserId}`,
      );

      setRefetchData();
      toast.success(`Qualification deleted successfully!`);
      handleClose();
      setLoading(false);
    } catch (error) {
      console.error('Something went wrong!', error);
      toast.error('Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  const [deleteText, setDeleteText] = useState('');
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDeleteText(event.target.value);
  };
  const isDeleteConfirmed = deleteText.trim() === 'DELETE';
  const handleClose = () => {
    setDeleteText('');
    onClose();
  };
  return (
    <WithdrawDialog
      title="Delete Qualification"
      open={open}
      onClose={handleClose}
      body={
        <div>
          <p className="font-dm text-3xl font-semibold text-gray-900">
            Are you sure you want to delete <br /> qualification?
          </p>
          <div className="flex  flex-col pt-7">
            <label
              htmlFor="deleteText"
              className="mb-1 text-start font-dm text-sm font-medium text-dark"
            >
              Type 'DELETE' to confirm <span className="text-red-500">*</span>
            </label>
            <TextField
              fullWidth
              type="text"
              color="info"
              autoComplete="off"
              placeholder="Enter Delete"
              size="small"
              name="deleteText"
              value={deleteText}
              onChange={handleInputChange}
              sx={{
                borderRadius: '8px',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  fontSize: '14px',
                  padding: '10px',
                  background: '#ffffff',
                },
                '& .MuiInputLabel-root': {
                  fontSize: '14px',
                },
              }}
            />
          </div>
        </div>
      }
      image={DeleteQualificationIcon}
      actions={[
        {
          label: 'No, Cancel',
          onClick: onClose,
          variant: 'none',
        },
        {
          label: 'Yes, Delete Qualification',
          onClick: handleDelete,
          variant: 'danger',
          disabled: !isDeleteConfirmed || loading,
        },
      ]}
    />
  );
};

export default DeleteStaffQualificationDialog;
