import React from 'react';

// eslint-disable-next-line import/no-unresolved
import ResetpasswordIcon from '@/assets/resetpassword.svg';
// eslint-disable-next-line import/no-unresolved

import { useResetUserPassword } from '../api/reset-user-password';
import WithdrawDialog from '../contract/onboardingProcess/dialogs/withdraw-dialog';

interface ResetPasswordUserDialogProps {
  open: boolean;
  onClose: () => void;
  selectedEmails?: string;
  handleMode: (
    mode:
      | 'view'
      | 'edit'
      | 'delete'
      | 'resetpassword'
      | 'resetsuccess'
      | 'resetsuccess-bulk',
  ) => void;
}

const ResetPasswordBulkDialog: React.FC<ResetPasswordUserDialogProps> = ({
  open,
  onClose,
  selectedEmails,
  handleMode,
}) => {
  const resetUserPassword = useResetUserPassword({
    mutationConfig: {
      onSuccess: () => {
        handleMode('resetsuccess-bulk');
      },
    },
  });

  const handleResetPassword = () => {
    resetUserPassword.mutate({
      data: {
        email: selectedEmails,
      },
    });
  };

  return (
    <div>
      <WithdrawDialog
        onClose={onClose}
        open={open}
        image={ResetpasswordIcon}
        title={`Reset Password for Selected Accounts`}
        body={
          <div style={{ textAlign: 'center' }}>
            {
              <div>
                {' '}
                <p className="font-dm text-3xl font-semibold text-gray-900">
                  Confirm Password Reset for Selected Accounts
                </p>{' '}
              </div>
            }
          </div>
        }
        actions={[
          {
            label: 'No, Cancel',
            onClick: onClose,
            variant: 'default',
          },
          {
            label: resetUserPassword.isPending
              ? 'Loading...'
              : 'Send Password Reset Email',
            onClick: handleResetPassword,
            variant: 'primary',
            disabled: resetUserPassword.isPending,
          },
        ]}
      />
    </div>
  );
};

export default ResetPasswordBulkDialog;
