import { TextField } from '@mui/material';
import React, { useState } from 'react';
import { toast } from 'react-toastify';

import DeleteOrganisationIcon from '@/assets/OrganisationDelete.svg';
import { getAdminAI } from '@/lib/auth';

import { useDeleteMangeOrganisation } from '../api/delete-tenant';

import { useRefetchData } from './admin-store';
import WithdrawDialog from '../contract/onboardingProcess/dialogs/withdraw-dialog';

interface CommonDialogProps {
  TenantID?: any;
  firstName: string;
  lastName: string;
  emailAddress: string;
  phone: string;
  tenantId: any;
  contactPersonLastName?: string;
  contactPersonName?: string;
}
interface DeleteOrgansationDialogProps {
  open: boolean;
  onClose: () => void;
  mode: 'single' | 'bulk';
  userData?: CommonDialogProps;
  bulkIds?: string[];
}
const DeleteOrganisationDialog: React.FC<DeleteOrgansationDialogProps> = ({
  open,
  onClose,
  mode,
  userData,
  bulkIds,
}) => {
  const [deleteText, setDeleteText] = useState('');
  const { setRefetchData } = useRefetchData();
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDeleteText(event.target.value);
  };
  const isDeleteConfirmed = deleteText.trim() === 'DELETE';

  const deleteOrganisation = useDeleteMangeOrganisation({
    mutationConfig: {
      onSuccess: () => {
        setDeleteText('');
        setRefetchData();
        toast.success(
          `${mode == 'single' ? 'Organisation' : 'Organisations'} deleted successfully!`,
        );
        onClose();
      },
    },
  });
  const admin = getAdminAI();
  const handleDelete = () => {
    const organisationId =
      mode === 'single' ? userData?.tenantId?.toString() : bulkIds?.toString();

    if (!organisationId) return;

    deleteOrganisation.mutate({
      data: {
        tenantId: organisationId,
        isDeleted: true,
        modifiedBy: admin?.id,
      },
    });
  };

  const getDialogContent = () => {
    if (mode === 'single') {
      return (
        <p className="font-dm text-3xl font-semibold text-gray-900">
          Are you sure you want to delete <br /> this organisation?
        </p>
      );
    }

    return (
      <p className="font-dm text-3xl font-semibold text-gray-900">
        Are you sure you want to delete <br /> these organisations?
      </p>
    );
  };

  const name =
    `${userData?.contactPersonName ?? ''} ${userData?.contactPersonLastName ?? ''}`.trim();

  let title =
    bulkIds?.length && bulkIds.length > 1
      ? 'Delete Organisations'
      : `Delete ${name || 'Organisation'}`;

  return (
    <div>
      <WithdrawDialog
        open={open}
        title={title}
        onClose={onClose}
        body={
          <div>
            {getDialogContent()}{' '}
            <div className="flex  flex-col pt-7">
              <label className="mb-1 text-start font-dm text-sm font-medium text-dark">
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
                    borderRadius: '10px',
                    fontSize: '14px',
                    padding: '6px',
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
        image={DeleteOrganisationIcon}
        actions={[
          {
            label: 'No, Cancel',
            onClick: onClose,
            variant: 'default',
          },
          {
            label: deleteOrganisation.isPending ? 'Loading ' : 'Yes, Delete it',
            onClick: handleDelete,
            variant: 'danger',
            disabled: !isDeleteConfirmed || deleteOrganisation.isPending,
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
                    borderRadius: '10px',
                    fontSize: '14px',
                    padding: '6px',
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
        icon={DeleteOrganisationIcon}
        actions={[
          {
            label: 'No, Cancel',
            onClick: onClose,
            variant: 'default',
          },
          {
            label: deleteOrganisation.isPending ? 'Loading ' : 'Yes, Delete it',
            onClick: handleDelete,
            variant: 'danger',
            disabled: !isDeleteConfirmed || deleteOrganisation.isPending,
          },
        ]}
      /> */}
    </div>
  );
};

export default DeleteOrganisationDialog;
