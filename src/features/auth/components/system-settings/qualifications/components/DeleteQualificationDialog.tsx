import { TextField } from '@mui/material';
import React, { useState } from 'react';

// eslint-disable-next-line import/order
import { toast } from 'react-toastify';
import { getUserAI } from '@/lib/auth';
import { useRefetchData } from '../../../admin-components/admin-store';
import WithdrawDialog from '../../../contract/onboardingProcess/dialogs/withdraw-dialog';
import { getData } from '@/services/apiservices';
import DeleteQualificationIcon from '@/assets/system-settings/delete-qualification-icon.svg';

interface CommonDialogProps {
  open: boolean;
  onClose: () => void;
  qualificationId: string;
}

const DeleteQualificationDialog: React.FC<CommonDialogProps> = ({
  open,
  onClose,
  qualificationId,
}) => {
  const { setRefetchData } = useRefetchData();
  const [loading, setLoading] = useState(false);
  const user = getUserAI();

  const handleDelete = async () => {
    try {
      setLoading(true);
      const response = await getData(
        'staff',
        `delete-qualification?qualificationId=${qualificationId}&modifiedBy=${user?.id}`,
      );

      setRefetchData();
      toast.success(`Qualification deleted successfully!`);
      handleClose();
      setLoading(false);
    } catch (error) {
      setLoading(false);
      toast.error('Something went wrong!');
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
    <>
      <WithdrawDialog
        title="Delete Qualifications"
        open={open}
        onClose={handleClose}
        body={
          <div>
            <p className="font-dm text-3xl font-semibold text-gray-900">
              Are you sure you want to delete <br /> qualification?
            </p>
            <div className="flex  flex-col pt-7">
              <label className="mb-1 text-start font-dm text-sm font-medium text-dark">
                Type 'DELETE' to confirm
                <span className="text-red-500">*</span>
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
    </>
  );
};

export default DeleteQualificationDialog;
