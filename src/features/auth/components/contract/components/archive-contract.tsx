import React from 'react';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { toast } from 'react-toastify';
import { getUserAI } from '@/lib/auth';
import ContractArchiveImage from '@/assets/contract/Archive-contract.svg';
import { useDeleteArchive } from '../api/delete-archive-contract';

interface DeleteArchiveContractProps {
  open: boolean;
  onClose: () => void;
  isResetFilter: () => void;
  SelectedData?: any;
}

const ArchiveContract: React.FC<DeleteArchiveContractProps> = ({
  open,
  onClose,
  isResetFilter,
  SelectedData,
}) => {
  const id = getUserAI();

  const archivedLabel = SelectedData?.isArchived ? 'UnArchive' : 'Archive';
  const archivedButtonLabel = SelectedData?.isArchived
    ? 'UnArchiving...'
    : 'Archiving...';

  const { mutate, isPending } = useDeleteArchive({
    mutationConfig: {
      onSuccess: () => {
        toast.success(`Selected Contract ${archivedLabel} successfully!`);
        isResetFilter();
      },
      onError: () => toast.error('Failed to update archive status'),
    },
  });

  const handleDeleteArchive = () => {
    mutate({
      data: {
        tblContractId: SelectedData.id,
        statusId: SelectedData.isArchived
          ? 'b58ef812-99f4-4f07-b3bc-0c0eb2eae20b'
          : '96308b74-2764-4022-87d5-aba6d16abefa',
        isArchived: !SelectedData.isArchived,
        isDeleted: false,
        modifiedBy: id?.id,
      },
    });
  };
  return (
    <PrimaryOffCanvas
      title={`Are you sure you want to ${archivedLabel} this Contract?`}
      open={open}
      onClose={onClose}
      width="md"
      actions={[
        {
          label: 'No, Cancel',
          onClick: onClose,
          variant: 'none',
          disabled: isPending,
        },
        {
          label: isPending ? archivedButtonLabel : `Ok ${archivedLabel} it.`,
          onClick: handleDeleteArchive,
          variant: 'danger',
          disabled: isPending,
        },
      ]}
    >
      <div className="flex h-full flex-col items-center justify-center">
        <img src={ContractArchiveImage} alt="" />
      </div>
    </PrimaryOffCanvas>
  );
};

export default ArchiveContract;
