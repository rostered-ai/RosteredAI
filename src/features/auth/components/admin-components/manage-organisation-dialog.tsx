import React, { useEffect, useState } from 'react';

import { Tenant } from '@/types/admin-components-types';

import AddUpdateTagDialog from './add-update-tag-dialog';
import DeleteOrganisationDialog from './delete-organisation-dialog';
import OrganisationStatusChangeDialog from './organisation-status-change-dialog';
import SendBulkOrganisationMailDialog from './send-bulk-mail-organisation';
import SendMailDialog from './send-mail-dialog';
interface UserData {
  tblUserId: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  phone: string;
  tenantId: string;
  tenantName: string;
  addTagAndColors: string;
  status: number;
  contactPersonLastName?: string;
  contactPersonName?: string;
}
interface UserManageProps {
  open: boolean;
  onClose: () => void;
  userData?: UserData;
  modes: string;
  bulkIds: any;
  selectedEmails?: string;
  selectedUser: Tenant[];
}
const ManageOrganisationDialog: React.FC<UserManageProps> = ({
  open,
  onClose,
  userData,
  bulkIds,
  modes,
  selectedEmails,
  selectedUser,
}) => {
  const [mode, setMode] = useState(modes);
  useEffect(() => {
    setMode(modes);
  }, [open]);

  return (
    <>
      {userData && (
        <>
          {mode === 'delete' && (
            <DeleteOrganisationDialog
              open={open}
              onClose={onClose}
              mode="single"
              userData={userData}
            />
          )}
          {mode === 'sendmail' && (
            <SendMailDialog open={open} onClose={onClose} userData={userData} />
          )}
          {mode === 'tag' && (
            <AddUpdateTagDialog
              open={open}
              onClose={onClose}
              userData={userData}
            />
          )}
          {mode === 'changestatus' && (
            <OrganisationStatusChangeDialog
              open={open}
              onClose={onClose}
              mode="single"
              userData={userData}
            />
          )}
        </>
      )}
      {bulkIds && (
        <>
          {mode === 'delete-bulk' && (
            <DeleteOrganisationDialog
              open={open}
              onClose={onClose}
              mode="bulk"
              bulkIds={bulkIds}
            />
          )}
          {mode === 'status-change-bulk' && (
            <OrganisationStatusChangeDialog
              open={open}
              onClose={onClose}
              mode="bulk"
              bulkIds={bulkIds}
            />
          )}
          {mode === 'send-mail-bulk' && (
            <SendBulkOrganisationMailDialog
              open={open}
              onClose={onClose}
              selectedEmails={selectedEmails}
              selectedUser={selectedUser}
            />
          )}
        </>
      )}
    </>
  );
};

export default ManageOrganisationDialog;
