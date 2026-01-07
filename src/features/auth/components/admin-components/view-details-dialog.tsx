import { Grid2 as Grid } from '@mui/material';
import React from 'react';

import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
interface FormData {
  tblUserId?: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  mobileNumber: string;
}
interface ViewUserDialogProps {
  open: boolean;
  onClose: () => void;
  userData: FormData;
  handleMode: (mode: 'view' | 'edit' | 'delete' | 'resetpassword') => void;
}

const ViewUserDialog: React.FC<ViewUserDialogProps> = ({
  open,
  onClose,
  userData,
  handleMode,
}) => {
  return (
    <PrimaryOffCanvas
      title="View User"
      open={open}
      width="xl"
      onClose={onClose}
      actions={[
        {
          label: 'Delete',
          onClick: () => handleMode('delete'),
          variant: 'danger',
        },
        {
          label: 'Reset Password',
          onClick: () => handleMode('resetpassword'),
          variant: 'dark',
        },
        {
          label: 'Edit User',
          onClick: () => handleMode('edit'),
          variant: 'primary',
        },
      ]}
    >
      {/* <MuiDialog
        title="View User"
        open={open}
        onClose={onClose}
        actions={[
          {
            label: 'Delete',
            onClick: () => handleMode('delete'),
            variant: 'danger',
          },
          {
            label: 'Reset Password',
            onClick: () => handleMode('resetpassword'),
            variant: 'dark',
          },
          {
            label: 'Edit User',
            onClick: () => handleMode('edit'),
            variant: 'primary',
          },
        ]}
      > */}
      {/* <div className="group-space"> */}
      <div className="form-container">
        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <strong>Name:</strong> {userData.firstName} {userData.lastName}
          </Grid>
          <Grid size={{ xs: 12 }}>
            <strong>Email Address:</strong> {userData.emailAddress}
          </Grid>
          <Grid size={{ xs: 12 }}>
            <strong>Mobile Number:</strong> {userData.mobileNumber || '-'}
          </Grid>
        </Grid>
      </div>
      {/* </div> */}
      {/* </MuiDialog> */}
    </PrimaryOffCanvas>
  );
};

export default ViewUserDialog;
