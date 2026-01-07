import React, { useEffect, useState } from 'react';
import BackToPendingLeavesSingle from './single/PendingSingleLeaveDialog';
import DeclineLeavesSingle from './single/DeclineSingleLeaveDialog';
import ApproveLeavesSingle from './single/ApporveSingleLeaveDialog';

interface LeavesManageDialogManageProps {
  open: boolean;
  onClose: () => void;
  singleData?: any;
  modes: string;
  handleViewClose?: () => void;
}
const LeavesManageDialog: React.FC<LeavesManageDialogManageProps> = ({
  open,
  onClose,
  singleData,
  modes,
  handleViewClose,
}) => {
  const [mode, setMode] = useState(modes);

  useEffect(() => {
    setMode(modes);
  }, [open, modes]);

  return (
    <>
      {singleData && (
        <>
          {mode === 'reset-to-pending-single-leave' && (
            <BackToPendingLeavesSingle
              open={open}
              onClose={onClose}
              SelectedData={singleData}
              handleViewClose={handleViewClose}
            />
          )}

          {mode === 'approve-single-leave' && (
            <ApproveLeavesSingle
              open={open}
              onClose={onClose}
              SelectedData={singleData}
              handleViewClose={handleViewClose}
            />
          )}

          {mode === 'decline-single-leave' && (
            <DeclineLeavesSingle
              open={open}
              onClose={onClose}
              SelectedData={singleData}
            />
          )}
        </>
      )}
    </>
  );
};

export default LeavesManageDialog;
