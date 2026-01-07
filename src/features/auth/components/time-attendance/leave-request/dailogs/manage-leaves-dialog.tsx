import React, { useEffect, useState } from 'react';

import SendMessagesLeaves from './bulk/send-message-leaves-dialog';
import BackToPendingLeaves from './bulk/reset-to-pending-leaves-dialog';
import DeclineLeaves from './bulk/decline-leaves-dialog';
import ApproveLeaves from './bulk/apporve-leaves-dialog';
import BackToPendingLeavesSingle from './single/reset-to-pending-single-leaves-dialog';
import DeclineLeavesSingle from './single/decline-single-leave-dialog';
import ApproveLeavesSingle from './single/apporve-single-leave-dialog';

interface LeavesManageDialogManageProps {
  open: boolean;
  onClose: () => void;
  LeavesData?: any[];
  singleData?: any;
  modes: string;
  bulkIds?: string[];
  handleViewClose?: () => void;
}
const LeavesManageDialog: React.FC<LeavesManageDialogManageProps> = ({
  open,
  onClose,
  LeavesData,
  singleData,
  modes,
  bulkIds,
  handleViewClose,
}) => {
  const [mode, setMode] = useState(modes);

  useEffect(() => {
    setMode(modes);
  }, [open, modes]);

  return (
    <>
      {bulkIds && (
        <>
          {mode === 'send-message-leaves-bulk' && (
            <SendMessagesLeaves
              open={open}
              onClose={onClose}
              bulkIds={bulkIds}
              LeavesData={LeavesData}
            />
          )}
          {mode === 'reset-to-pending-leaves-bulk' && (
            <BackToPendingLeaves
              open={open}
              onClose={onClose}
              bulkIds={bulkIds}
              LeavesData={LeavesData}
            />
          )}

          {mode === 'approve-leaves-bulk' && (
            <ApproveLeaves
              open={open}
              onClose={onClose}
              bulkIds={bulkIds}
              LeavesData={LeavesData}
            />
          )}

          {mode === 'decline-leaves-bulk' && (
            <DeclineLeaves
              open={open}
              onClose={onClose}
              bulkIds={bulkIds}
              LeavesData={LeavesData}
            />
          )}
        </>
      )}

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
