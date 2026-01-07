import React, { useEffect, useState } from 'react';

import CopyDialog from './copy-location-dialog';
import DuplicateDialog from './duplicate-dialog';

interface LocationProps {
  open: boolean;
  onClose: () => void;
  locationData?: any;
  modes: string;
}
const LocationDialogs: React.FC<LocationProps> = ({
  open,
  onClose,
  locationData,

  modes,
}) => {
  const [mode, setMode] = useState(modes);
  useEffect(() => {
    setMode(modes);
  }, [open]);

  return (
    <>
      {mode === 'copysetting' && (
        <CopyDialog locationData={locationData} open={open} onClose={onClose} />
      )}
      {mode === 'duplicate' && (
        <DuplicateDialog
          open={open}
          onClose={onClose}
          locationData={locationData}
        />
      )}
    </>
  );
};

export default LocationDialogs;
