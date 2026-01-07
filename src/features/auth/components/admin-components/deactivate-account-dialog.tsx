import React from 'react';

// eslint-disable-next-line import/order
import { toast } from 'react-toastify';
import DeactivateAccountIcon from '@/assets/Deactivateuser.svg';
import { getAdminAI } from '@/lib/auth';

import { useActiveInactiveUser } from '../api/active-inactive-user';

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

const DeactivateAccountDialog: React.FC<CommonDialogProps> = ({
  open,
  onClose,
  mode,
  userData,
  bulkIds,
}) => {
  const { setRefetchData } = useRefetchData();

  const inactiveUser = useActiveInactiveUser({
    mutationConfig: {
      onSuccess: () => {
        setRefetchData();
        toast.success(
          `${mode == 'single' ? 'User' : 'Users'} deactivated successfully!`,
        );
        onClose();
      },
    },
  });

  const admin = getAdminAI();

  const handleDeactivate = () => {
    const userId =
      mode === 'single' ? userData?.tblUserId?.toString() : bulkIds?.toString();

    if (!userId) return;

    inactiveUser.mutate({
      data: {
        userId,
        status: 0,
        modifiedBy: admin?.id,
      },
    });
  };

  const getDialogContent = () => {
    if (mode === 'single') {
      return (
        <p className="font-dm text-3xl font-semibold text-gray-900">
          Are you sure you want to deactivate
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
        Are You Sure You Want to Deactivate These Accounts?
      </p>
    );
  };

  return (
    <WithdrawDialog
      onClose={onClose}
      open={open}
      image={DeactivateAccountIcon}
      title={`Deactivate ${userData?.firstName} ${userData?.lastName} Account`}
      body={<div style={{ textAlign: 'center' }}>{getDialogContent()}</div>}
      actions={[
        {
          label: 'No, Cancel',
          onClick: onClose,
          variant: 'default',
        },
        {
          label: inactiveUser.isPending ? 'Loading' : 'Yes, Deactivate',
          onClick: handleDeactivate,
          variant: 'danger',
          disabled: inactiveUser.isPending,
        },
      ]}
    />
    // <SecondaryDialog
    //   open={open}
    //   onClose={onClose}
    //   body={<div>{getDialogContent()}</div>}
    //   icon={DeactivateAccountIcon}
    //   actions={[
    //     {
    //       label: 'No, Cancel',
    //       onClick: onClose,
    //       variant: 'default',
    //     },
    //     {
    //       label: inactiveUser.isPending ? 'Loading' : 'Yes, Deactivate',
    //       onClick: handleDeactivate,
    //       variant: 'danger',
    //       disabled: inactiveUser.isPending,
    //     },
    //   ]}
    // />
  );
};

export default DeactivateAccountDialog;
