import React from 'react';

import ResetPasswordSuccess from '@/assets/ResetPasswordSuccess.svg';
import WithdrawDialog from '../contract/onboardingProcess/dialogs/withdraw-dialog';
import { AdminUser } from '@/types/admin-components-types';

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
  userData?: UserData | null;
  selectedUser?: AdminUser[];
}

const ResetPasswordSuccessDialog: React.FC<ResetPasswordUserDialogProps> = ({
  open,
  onClose,
  userData,
  selectedUser,
}) => {
  console.log('selectedUser', selectedUser, userData);
  return (
    <WithdrawDialog
      onClose={onClose}
      open={open}
      image={ResetPasswordSuccess}
      title="Password Reset Successful"
      actions={[
        {
          label: 'Back to Manage User',
          onClick: onClose,
          variant: 'default',
        },
      ]}
      body={
        <div>
          {selectedUser && selectedUser.length > 1 ? (
            <p className="font-dm text-3xl font-semibold text-gray-900">
              We have sent reset password link to{' '}
              <span className="font-bold">the selected users' </span> email
              addresses.
            </p>
          ) : (
            <p className="font-dm text-3xl font-semibold text-gray-900">
              We have sent the password reset link to{' '}
              <span className="font-bold">
                {`${userData?.firstName} ${userData?.lastName}`}’s
              </span>{' '}
              email address.
            </p>
          )}
        </div>
      }
    />
    // <div>
    //   <SecondaryDialog
    //     open={open}
    //     onClose={onClose}
    //     body={
    //       <div>
    //         {' '}
    //         <p className="font-dm text-3xl font-semibold text-gray-900">
    //           We have sent the password reset link to
    //           <span className="font-bold">
    //             {' '}
    //             {`${userData.firstName} ${userData.lastName}`}’s
    //           </span>{' '}
    //           email address.
    //         </p>{' '}
    //       </div>
    //     }
    //     icon={ResetPasswordSuccess}
    //     actions={[
    //       {
    //         label: 'Back to Manage User',
    //         onClick: onClose,
    //         variant: 'default',
    //       },
    //     ]}
    //   />
    // </div>
  );
};

export default ResetPasswordSuccessDialog;
