import React from 'react';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

interface WithdrawProps {
  open: boolean;
  onClose: () => void;
  SelectedData?: any;
  image?: any;
  title: string;
  actions: any;
  body?: React.ReactNode;
}

const WithdrawDialog: React.FC<WithdrawProps> = ({
  open,
  SelectedData,
  onClose,
  image,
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
        <img src={image} alt="" />
        <p className="wrap-text">{body}</p>
      </div>
    </PrimaryOffCanvas>
  );
};

export default WithdrawDialog;
