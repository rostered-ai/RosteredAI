import { TextField } from '@mui/material';
import React, { useState } from 'react';
import { toast } from 'react-toastify';

import DeleteIcon from '@/assets/DeleteDialog.svg';
import { SecondaryDialog } from '@/components/ui/secondary-mui-dialog';

import { useRefetchData } from '../../admin-components/admin-store';
import { useDeleteArea } from '../../api/delete-area';

interface DeleteConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  areaId: number;
  areaName?: string;
  apiCall?: () => void;
}

const DeleteConfirmationDialog: React.FC<DeleteConfirmationDialogProps> = ({
  open,
  onClose,
  areaId,
  areaName = '',
  apiCall = () => { }
}) => {
  const [deleteText, setDeleteText] = useState('');
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDeleteText(event.target.value);
  };
  const { setRefetchData } = useRefetchData();
  const isDeleteConfirmed = deleteText.trim() === 'DELETE';
  const deleteArea = useDeleteArea({
    mutationConfig: {
      onSuccess: async () => {
        setDeleteText('');
        toast.success('The area has been deleted successfully.');
        setRefetchData();
        onClose();
        apiCall();
      },
    },
  });

  const handleDelete = () => {
    deleteArea.mutate({
      data: {
        TenantAreaID: areaId,
      },
    });
  };
  return (
    <SecondaryDialog
      open={open}
      onClose={onClose}
      icon={DeleteIcon}
      body={
        <div className="w-full">
          <p className="font-dm text-3xl font-semibold text-gray-900">
            Are you sure you want to <br /> Delete {areaName} area?
          </p>{' '}
          <div className="flex w-full flex-col pt-7">
            <label className="mb-1 text-start font-dm text-sm font-medium text-dark">
              {'Please type DELETE to confirm this action'}{' '}
              <span className="text-red-500">*</span>
            </label>
            <TextField
              fullWidth
              type="text"
              color="info"
              autoComplete="off"
              placeholder="Type DELETE here"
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
                  background: '#Fffff',
                },
                '& .MuiInputLabel-root': {
                  fontSize: '14px',
                },
              }}
            />
          </div>
        </div>
      }
      actions={[
        {
          label: 'No, Cancel',
          variant: 'default',
          onClick: onClose,
        },
        {
          label: 'Yes, Delete',
          variant: 'danger',
          onClick: handleDelete,
          disabled: !isDeleteConfirmed || deleteArea.isPending,
        },
      ]}
    />
  );
};

export { DeleteConfirmationDialog };
