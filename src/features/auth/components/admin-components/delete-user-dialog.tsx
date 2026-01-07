import { TextField } from '@mui/material';
import React, { useState } from 'react';

// eslint-disable-next-line import/order
import { toast } from 'react-toastify';
import DeleteUserIcon from '@/assets/DeleteUserIcon.svg';
import { getAdminAI } from '@/lib/auth';

import { useDeleteUser } from '../api/delete-user';

import { useRefetchData } from './admin-store';
import WithdrawDialog from '../contract/onboardingProcess/dialogs/withdraw-dialog';

interface CommonDialogProps {
  open: boolean;
  onClose: () => void;
  mode: 'single' | 'bulk';
  userData?: {
    tblUserId?: string;
    firstName: string;
    lastName: string;
  };
  bulkIds?: string[];
}

const DeleteUserDialog: React.FC<CommonDialogProps> = ({
  open,
  onClose,
  mode,
  userData,
  bulkIds,
}) => {
  const { setRefetchData } = useRefetchData();
  const deleteUser = useDeleteUser({
    mutationConfig: {
      onSuccess: () => {
        setRefetchData();
        toast.success(
          `${mode == 'single' ? 'User' : 'Users'} deleted successfully!`,
        );
        onClose();
      },
    },
  });

  const admin = getAdminAI();

  const handleDelete = () => {
    const userId =
      mode === 'single' ? userData?.tblUserId?.toString() : bulkIds?.toString();

    if (!userId) return;

    deleteUser.mutate({
      data: {
        userId: userId,
        isDeleted: true,
        modifiedBy: admin?.id,
      },
    });
  };
  const [deleteText, setDeleteText] = useState('');
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDeleteText(event.target.value);
  };
  const isDeleteConfirmed = deleteText.trim() === 'DELETE';
  const getDialogContent = () => {
    if (mode === 'single') {
      return (
        <p className="font-dm text-3xl font-semibold text-gray-900">
          Are you sure you want to delete <br />
          <span className="font-bold">
            {' '}
            {`${userData?.firstName} ${userData?.lastName}`}’s
          </span>{' '}
          account?
        </p>
      );
    }

    return (
      <p className="font-dm text-3xl font-semibold text-gray-900">
        Are you sure you want to delete <br /> these users?
      </p>
    );
  };

  return (
    <>
      <WithdrawDialog
        title="Delete User"
        open={open}
        onClose={onClose}
        body={
          <div>
            {getDialogContent()}{' '}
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
        image={DeleteUserIcon}
        actions={[
          {
            label: 'No, Cancel',
            onClick: onClose,
            variant: 'default',
          },
          {
            label: mode === 'single' ? 'Yes, Delete account' : 'Yes, Delete',
            onClick: handleDelete,
            variant: 'danger',
            disabled: !isDeleteConfirmed || deleteUser.isPending,
          },
        ]}
      />
      {/* <SecondaryDialog
        open={open}
        onClose={onClose}
        body={
          <div>
            {getDialogContent()}{' '}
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
        icon={DeleteUserIcon}
        actions={[
          {
            label: 'No, Cancel',
            onClick: onClose,
            variant: 'default',
          },
          {
            label: mode === 'single' ? 'Yes, Delete account' : 'Yes, Delete',
            onClick: handleDelete,
            variant: 'danger',
            disabled: !isDeleteConfirmed || deleteUser.isPending,
          },
        ]}
      /> */}
    </>
  );
};

export default DeleteUserDialog;
