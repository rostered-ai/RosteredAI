import React from 'react';

// eslint-disable-next-line import/no-unresolved
import ResetpasswordIcon from '@/assets/resetpassword.svg';
// eslint-disable-next-line import/no-unresolved

import { useResetUserPassword } from '../api/reset-user-password';
import WithdrawDialog from '../contract/onboardingProcess/dialogs/withdraw-dialog';

interface UserData {
  tblUserId?: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  mobileNumber: string;
}

interface ResetPasswordUserDialogProps {
  open: boolean;
  onClose: () => void;
  userData: UserData;
  handleMode: (
    mode: 'view' | 'edit' | 'delete' | 'resetpassword' | 'resetsuccess',
  ) => void;
}

const ResetPasswordDialog: React.FC<ResetPasswordUserDialogProps> = ({
  open,
  onClose,
  userData,
  handleMode,
}) => {
  const resetUserPassword = useResetUserPassword({
    mutationConfig: {
      onSuccess: () => {
        console.log('reset done');
        handleMode('resetsuccess');
      },
    },
  });

  const handleResetPassword = () => {
    resetUserPassword.mutate({
      data: {
        email: userData.emailAddress,
      },
    });
  };

  return (
    <WithdrawDialog
      onClose={onClose}
      open={open}
      image={ResetpasswordIcon}
      title={`Reset ${userData.firstName} ${userData.lastName} Account Password`}
      body={
        <div style={{ textAlign: 'center' }}>
          <p className="font-dm text-3xl font-semibold text-[#222222]">
            Are you sure you want to reset{' '}
            <span className="font-bold">
              {`${userData.firstName} ${userData.lastName}`}’s{' '}
            </span>
            account password?
          </p>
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
            : 'Send Reset Password Link',
          onClick: handleResetPassword,
          variant: 'primary',
          disabled: resetUserPassword.isPending,
        },
      ]}
    />
    // <div>
    //   <SecondaryDialog
    //     open={open}
    //     onClose={onClose}
    //     body={
    //       <div>
    //         {' '}
    //         <p className="font-dm text-3xl font-semibold text-gray-900">
    //           Are you sure you want to reset
    //           <span className="font-bold">
    //             {' '}
    //             {`${userData.firstName} ${userData.lastName}`}’s
    //           </span>{' '}
    //           password?
    //         </p>{' '}
    //       </div>
    //     }
    //     icon={ResetpasswordIcon}
    //     actions={[
    //       {
    //         label: 'No, Cancel',
    //         onClick: onClose,
    //         variant: 'default',
    //       },
    //       {
    //         label: resetUserPassword.isPending
    //           ? 'Loading...'
    //           : 'Send Reset Password Link',
    //         onClick: handleResetPassword,
    //         variant: 'primary',
    //         disabled: resetUserPassword.isPending,
    //       },
    //     ]}
    //   />
    // </div>
  );
};

export default ResetPasswordDialog;
