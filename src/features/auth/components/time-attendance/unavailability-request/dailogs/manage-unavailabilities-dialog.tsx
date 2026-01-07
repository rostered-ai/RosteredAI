import React, { useEffect, useState } from 'react';

import BackToPendingUnavailabilities from './bulk/reset-to-pending-unavailabilities-dialog';
import DeclineUnavailabilities from './bulk/decline-unavailabilities-dialog';
import ApproveUnavailabilities from './bulk/apporve-unavailabilities-dialog';
import BackToPendingUnavailability from './single/reset-to-pending-unavailabilities-dialog';
import DeclineUnavailability from './single/decline-unavailabilities-dialog';
import ApproveUnavailability from './single/apporve-unavailabilities-dialog';

interface UnavailabilitiesManageDialogManageProps {
  open: boolean;
  onClose: () => void;
  onCloseSubmitted: () => void;
  unAvailabilitiesData?: any[];
  singleData?: any;
  modes: string;
  bulkIds?: string[];
}
const UnavailabilitiesManageDialog: React.FC<
  UnavailabilitiesManageDialogManageProps
> = ({
  open,
  onClose,
  onCloseSubmitted,
  unAvailabilitiesData,
  singleData,
  modes,
  bulkIds,
}) => {
  const [mode, setMode] = useState(modes);

  useEffect(() => {
    setMode(modes);
  }, [open, modes]);

  return (
    <>
      {bulkIds && (
        <>
          {mode === 'reset-to-pending-unavailabilities-bulk' && (
            <BackToPendingUnavailabilities
              open={open}
              onClose={onClose}
              bulkIds={bulkIds}
              unAvailabilitiesData={unAvailabilitiesData}
            />
          )}

          {mode === 'approve-unavailabilities-bulk' && (
            <ApproveUnavailabilities
              open={open}
              onClose={onClose}
              bulkIds={bulkIds}
              unAvailabilitiesData={unAvailabilitiesData}
            />
          )}

          {mode === 'decline-unavailabilities-bulk' && (
            <DeclineUnavailabilities
              open={open}
              onClose={onClose}
              bulkIds={bulkIds}
              unAvailabilitiesData={unAvailabilitiesData}
            />
          )}
        </>
      )}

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
