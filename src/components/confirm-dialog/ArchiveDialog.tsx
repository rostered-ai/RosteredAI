import React from 'react';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import ArchiveImage from '@/assets/contract/Archive-contract.svg';

interface WithdrawProps {
  open: boolean;
  onClose: () => void;
  title: string;
  actions: any;
  body?: React.ReactNode;
}

const ArchiveDialog: React.FC<WithdrawProps> = ({
  open,
  onClose,
  title,
  actions,
  body,
}) => {
  return (
    <PrimaryOffCanvas
      title={title}
      open={open}
      onClose={onClose}
      width="md"
      actions={actions}
    >
      <div className="flex h-full flex-col items-center justify-center text-center">
        <img src={ArchiveImage} alt="ArchiveDialog" />
        {body}
      </div>
    </PrimaryOffCanvas>
  );
};

export default ArchiveDialog;
