import React, { useEffect, useState } from 'react';

import { AdminUser, StaffType } from '@/types/admin-components-types';

import AddLocations from './add-locations-dialog';
import SendInvitations from './send-invitations-dialog';
import AddTraining from './add-training-bulk';
import SendInvitationBulk from './send-invitations-bulk';
import ArchiveTeamMember from './archive-teammember';

interface StaffManageProps {
  open: boolean;
  onClose: (isReset?: boolean) => void;
  userData: StaffType[];
  modes: string;
  bulkIds?: string[];
  selectedEmails?: string;
  selectedNames?: string;
}
const StaffManageDialog: React.FC<StaffManageProps> = ({
  open,
  onClose,
  userData,
  modes,
  bulkIds,
}) => {
  const [mode, setMode] = useState(modes);
  useEffect(() => {
    setMode(modes);
  }, [open, modes]);
  console.log(userData, 'staffData');
  return (
    <>
      {bulkIds && (
        <>
          {mode === 'add-locations-bulk' && (
            <AddLocations
              open={open}
              onClose={onClose}
              bulkIds={bulkIds}
              usersData={userData}
            />
          )}
          {mode === 'add-training-bulk' && (
            <AddTraining
              open={open}
              onClose={onClose}
              bulkIds={bulkIds}
              usersData={userData}
            />
          )}
          {mode === 'archive-team-bulk' && (
            <ArchiveTeamMember
              usersData={userData}
              open={open}
              onClose={onClose}
              bulkIds={bulkIds}
            />
          )}

          {/* {mode === 'send-invitation-bulk' && (
            <SendInvitations open={open} onClose={onClose} bulkIds={bulkIds} />
          )} */}
          {mode === 'send-invitation-bulk' && (
            <SendInvitationBulk
              open={open}
              onClose={onClose}
              bulkIds={bulkIds}
              usersData={userData}
            />
          )}
        </>
      )}
    </>
  );
};

export default StaffManageDialog;
