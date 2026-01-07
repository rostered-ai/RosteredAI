import {
  Grid2 as Grid,
  RadioGroup,
  FormControlLabel,
  Radio,
} from '@mui/material';
import React, { useState } from 'react';

// eslint-disable-next-line import/order
import { getAdminAI } from '@/lib/auth';

import { useActiveInactiveOrganisation } from '../api/active-inactive-organisation';

import { useRefetchData } from './admin-store';
import { toast } from 'react-toastify';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

interface CommonDialogProps {
  open: boolean;
  onClose: () => void;
  mode: 'single' | 'bulk';
  userData?: {
    tenantId: any;
    firstName: string;
    lastName: string;
    status: number;
  };
  bulkIds?: string[];
}

const OrganisationStatusChangeDialog: React.FC<CommonDialogProps> = ({
  open,
  onClose,
  mode,
  userData,
  bulkIds,
}) => {
  const admin = getAdminAI();
  const { setRefetchData } = useRefetchData();

  const OrganisationStatusChange = useActiveInactiveOrganisation({
    mutationConfig: {
      onSuccess: () => {
        console.log('Status change completed');
        toast.success('Status Changed Successfully');
        setRefetchData();
        onClose();
      },
    },
  });

  const [status, setStatus] = useState<number>(
    mode === 'single' ? (userData?.status ?? 1) : 1,
  );

  const handleActiveAndInactive = () => {
    const tenantId =
      mode === 'single' ? userData?.tenantId.toString() : bulkIds?.toString();
    if (!tenantId) return;

    OrganisationStatusChange.mutate({
      data: {
        TenantID: tenantId,
        status: status,
        modifiedBy: admin?.id,
      },
    });
  };

  const handleStatusChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setStatus(Number(event.target.value));
  };

  return (
    <PrimaryOffCanvas
      title="Change Status for Selected Organisations"
      open={open}
      onClose={onClose}
      width="xl"
      actions={[
        { label: 'Cancel', onClick: onClose, variant: 'dark' },
        {
          label: OrganisationStatusChange.isPending
            ? 'Loading'
            : 'Change Status',
          onClick: handleActiveAndInactive,
          variant: 'primary',
          disabled: OrganisationStatusChange.isPending,
        },
      ]}
    >
      {/* <MuiDialog
        title="Change Status for Selected Organisations"
        open={open}
        onClose={onClose}
        actions={[
          { label: 'Cancel', onClick: onClose, variant: 'dark' },
          {
            label: OrganisationStatusChange.isPending
              ? 'Loading'
              : 'Change Status',
            onClick: handleActiveAndInactive,
            variant: 'primary',
            disabled: OrganisationStatusChange.isPending,
          },
        ]}
      > */}
      <div>
        <Grid
          sx={{
            display: 'flex',
            justifyContent: 'flex-start',
          }}
          container
        >
          <RadioGroup
            row
            value={status}
            onChange={handleStatusChange}
            aria-label="status"
            sx={{
              justifyContent: 'center',
              gap: 3,
              '& .MuiFormControlLabel-root': { margin: '0 !important' },
            }}
          >
            <FormControlLabel
              value={1}
              control={
                <Radio
                  color="primary"
                  sx={{
                    color: 'rgb(82, 175, 251)',
                    '&.Mui-checked': { color: 'rgb(82, 175, 251)' },
                  }}
                />
              }
              label="Active"
            />
            <FormControlLabel
              value={0}
              control={
                <Radio
                  color="primary"
                  sx={{
                    color: 'rgb(82, 175, 251)',
                    '&.Mui-checked': { color: 'rgb(82, 175, 251)' },
                  }}
                />
              }
              label="In-active"
            />
          </RadioGroup>
        </Grid>
      </div>
      {/* </MuiDialog> */}
    </PrimaryOffCanvas>
  );
};

export default OrganisationStatusChangeDialog;
