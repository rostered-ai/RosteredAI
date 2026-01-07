import React, { useEffect, useState } from 'react';
import BackToPendingUnavailability from './single/ResettoPendingUnavailabilitiesDialog';
import ApproveUnavailability from './single/ApporveUnavailabilitiesDialog';
import DeclineUnavailability from './single/DeclineUnavailabilitiesDialog';

interface UnavailabilitiesManageDialogManageProps {
  open: boolean;
  onClose: () => void;
  onCloseSubmitted: () => void;
  singleData?: any;
  modes: string;
}
const UnavailabilitiesManageDialog: React.FC<
  UnavailabilitiesManageDialogManageProps
> = ({ open, onClose, onCloseSubmitted, singleData, modes }) => {
  const [mode, setMode] = useState(modes);

  useEffect(() => {
    setMode(modes);
  }, [open, modes]);

  return (
    <>
      {singleData && (
        <>
          {mode === 'reset-to-pending-single-unavailability' && (
            <BackToPendingUnavailability
              open={open}
              onClose={onClose}
              SelectedData={singleData}
              onCloseSubmitted={onCloseSubmitted}
            />
          )}

          {mode === 'approve-single-unavailability' && (
            <ApproveUnavailability
              open={open}
              onClose={onClose}
              SelectedData={singleData}
              onCloseSubmitted={onCloseSubmitted}
            />
          )}

          {mode === 'decline-single-unavailability' && (
            <DeclineUnavailability
              open={open}
              onClose={onClose}
              SelectedData={singleData}
              onCloseSubmitted={onCloseSubmitted}
            />
          )}
        </>
      )}
    </>
  );
};

export default UnavailabilitiesManageDialog;
