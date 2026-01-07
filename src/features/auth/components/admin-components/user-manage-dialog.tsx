import React, { useEffect, useState } from 'react';

import { AdminUser } from '@/types/admin-components-types';

import ActivateAccountDialog from './activate-account-dialog';
import DeactivateAccountDialog from './deactivate-account-dialog';
import DeleteUserDialog from './delete-user-dialog';
import EditUserDialog from './edit-user-dialog';
import ResetPasswordDialog from './reset-password-dialog';
import ResetPasswordSuccessDialog from './reset-password-success';
import ResetPasswordBulkDialog from './reset-password-user-bulk-dialog';
import SendBulkUserMailDialog from './send-bulk-mail-user';
import SendMailDialog from './send-mail-dialog';
import ViewUserDialog from './view-details-dialog';
interface UserData {
  tblUserId?: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  mobileNumber: string;
  tenantName: string;
  status: number;
}
interface UserManageProps {
  open: boolean;
  onClose: () => void;
  userData?: UserData;
  modes: string;
  bulkIds?: string[];
  selectedEmails?: string;
  selectedNames?: string;
  selectedUser: AdminUser[];
}
const UserManageDialog: React.FC<UserManageProps> = ({
  open,
  onClose,
  userData,
  modes,
  bulkIds,
  selectedUser,
}) => {
  const [mode, setMode] = useState(modes);
  const handleModeChange = (
    newMode:
      | 'view'
      | 'edit'
      | 'delete'
      | 'reset'
      | 'resetpassword'
      | 'activate'
      | 'deactivate'
      | 'sendmail'
      | 'resetsuccess'
      | 'resetsuccess-bulk',
  ) => {
    setMode(newMode);
  };
  useEffect(() => {
    setMode(modes);
  }, [open]);

  console.log('UserManageDialog mode', mode);
  console.log('UserManageDialog mode', userData);

  return (
    <>
      {userData && (
        <>
          {mode === 'view' && (
            <ViewUserDialog
              open={open}
              onClose={onClose}
              handleMode={handleModeChange}
              userData={userData}
            />
          )}
          {mode === 'edit' && (
            <EditUserDialog open={open} onClose={onClose} userData={userData} />
          )}
          {mode === 'delete' && (
            <DeleteUserDialog
              open={open}
              onClose={onClose}
              mode="single"
              userData={userData}
            />
          )}
          {mode === 'resetpassword' && (
            <ResetPasswordDialog
              open={open}
              onClose={onClose}
              userData={userData}
              handleMode={handleModeChange}
            />
          )}
          {mode === 'activate' && (
            <ActivateAccountDialog
              open={open}
              onClose={onClose}
              mode="single"
              userData={userData}
            />
          )}
          {mode === 'deactivate' && (
            <DeactivateAccountDialog
              open={open}
              onClose={onClose}
              mode="single"
              userData={userData}
            />
          )}
          {mode === 'sendmail' && (
            <SendMailDialog open={open} onClose={onClose} userData={userData} />
          )}
          {mode === 'resetsuccess' && (
            <ResetPasswordSuccessDialog
              open={open}
              onClose={onClose}
              userData={userData}
            />
          )}
        </>
      )}
      {bulkIds && (
        <>
          {mode === 'delete-bulk' && (
            <DeleteUserDialog
              open={open}
              onClose={onClose}
              mode="bulk"
              bulkIds={bulkIds}
            />
          )}
          {mode === 'activate-bulk' && (
            <ActivateAccountDialog
              open={open}
              onClose={onClose}
              mode="bulk"
              bulkIds={bulkIds}
            />
          )}
          {mode === 'deactivate-bulk' && (
            <DeactivateAccountDialog
              open={open}
              onClose={onClose}
              mode="bulk"
              bulkIds={bulkIds}
            />
          )}
          {mode === 'send-mail-bulk' && (
            <SendBulkUserMailDialog
              open={open}
              onClose={onClose}
              selectedUser={selectedUser}
            />
          )}
          {mode === 'send-resetpassword-bulk' && (
            <ResetPasswordBulkDialog
              open={open}
              onClose={onClose}
              selectedEmails={selectedUser
                .map((user) => user.emailAddress)
                .join(',')}
              handleMode={handleModeChange}
            />
          )}
          {mode === 'resetsuccess-bulk' && (
            <ResetPasswordSuccessDialog
              open={open}
              onClose={onClose}
              selectedUser={selectedUser}
            />
          )}
        </>
      )}
    </>
  );
};

export default UserManageDialog;
