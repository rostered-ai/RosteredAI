import React from 'react';
import { toast } from 'react-toastify';

import ActivateAccountIcon from '@/assets/ActivateAccount.svg';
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

const ActivateAccountDialog: React.FC<CommonDialogProps> = ({
  open,
  onClose,
  mode,
  userData,
  bulkIds,
}) => {
  const { setRefetchData } = useRefetchData();

  const activeUser = useActiveInactiveUser({
    mutationConfig: {
      onSuccess: () => {
        toast.success(
          `${mode == 'single' ? 'User' : 'Users'} activated successfully!`,
        );
        setRefetchData();
        onClose();
      },
    },
  });

  const admin = getAdminAI();

  const handleActivate = () => {
    const userId =
      mode === 'single' ? userData?.tblUserId?.toString() : bulkIds?.toString();

    if (!userId) return;

    activeUser.mutate({
      data: {
        userId,
        status: 1,
        modifiedBy: admin?.id,
      },
    });
  };

  const getDialogContent = () => {
    if (mode === 'single') {
      return (
        <p className="font-dm text-3xl font-semibold text-gray-900">
          Are you sure you want to activate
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
        Are You Sure You Want to Activate These Accounts?
      </p>
    );
  };

  return (
    <WithdrawDialog
      onClose={onClose}
      open={open}
      image={ActivateAccountIcon}
      title={`Activate ${userData?.firstName} ${userData?.lastName} Account`}
      body={<div style={{ textAlign: 'center' }}>{getDialogContent()}</div>}
      actions={[
        {
          label: 'No, Cancel',
          onClick: onClose,
          variant: 'default',
        },
        {
          label: activeUser.isPending ? 'Loading' : 'Yes, Activate',
          onClick: handleActivate,
          variant: 'green',
          disabled: activeUser.isPending,
        },
      ]}
    />
    // <SecondaryDialog
    //   open={open}
    //   onClose={onClose}
    //   body={<div>{getDialogContent()}</div>}
    //   icon={ActivateAccountIcon}
    //   actions={[
    //     {
    //       label: 'No, Cancel',
    //       onClick: onClose,
    //       variant: 'default',
    //     },
    //     {
    //       label: activeUser.isPending ? 'Loading' : 'Yes, Activate',
    //       onClick: handleActivate,
    //       variant: 'green',
    //       disabled: activeUser.isPending,
    //     },
    //   ]}
    // />
  );
};

export default ActivateAccountDialog;
