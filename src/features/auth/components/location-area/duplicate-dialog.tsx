import { zodResolver } from '@hookform/resolvers/zod';
import { Grid2 as Grid, InputAdornment, TextField } from '@mui/material';
import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import multiUser from '../../../../assets/multiUserIcon.svg';

import { MuiDialog } from '@/components/ui/primary-mui-dialog';

import 'react-phone-input-2/lib/style.css';
import SwitchConcent from '@/components/ui/switch/switch';
import InfoTooltip from '@/components/ui/tooltip/tooltip';
import { FieldLimits } from '@/constants/fieldLimits';

interface DuplicateProps {
  open: boolean;
  onClose: () => void;
  locationData: any;
}
const userSchema = z.object({
  locationName: z.string().min(1, 'New Location Name is required'),
  address: z.string().min(1, 'Address is required'),
});

const DuplicateDialog: React.FC<DuplicateProps> = ({
  open,
  onClose,
  locationData,
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(userSchema),
  });
  console.log(locationData, 'locationsData');
  return (
    <MuiDialog
      title={`Duplicate ${locationData?.locationName}`}
      open={open}
      onClose={onClose}
      actions={[
        { label: 'Cancel', onClick: onClose, variant: 'dark' },
        {
          label: 'Duplicate!',
          onClick: onClose,
          variant: 'primary',
        },
      ]}
    >
      <Grid
        sx={{ paddingY: '10px' }}
        container
        rowSpacing={1}
        columnSpacing={{ xs: 1, sm: 2, md: 3 }}
      >
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label className="form-label">
              New Location Name
              <InfoTooltip title="Enter name of the new location" />
            </label>
            <TextField
              // disabled={loading}
              type="text"
              color="info"
              autoComplete="false"
              placeholder="Enter name of the new location"
              size="small"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <img alt="micro" src={multiUser} />
                    </InputAdornment>
                  ),
                  autoComplete: 'new-password',
                  inputProps: {
                    maxLength: FieldLimits.locationName,
                  },
                },
              }}
              {...register('locationName')}
              error={!!errors.locationName}
              helperText={errors.locationName?.message as string}
            />
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label className="form-label">
              Address
              <InfoTooltip title="Enter address of the new location" />
            </label>
            <TextField
              // disabled={loading}
              type="text"
              color="info"
              autoComplete="false"
              placeholder="Enter address of the new location"
              size="small"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <img alt="micro" src={multiUser} />
                    </InputAdornment>
                  ),
                  autoComplete: 'new-password',
                  inputProps: {
                    maxLength: FieldLimits.addressLine1,
                  },
                },
              }}
              {...register('address')}
              error={!!errors.address}
              helperText={errors.address?.message as string}
            />
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
          <div
            className="form-group"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <SwitchConcent className='input-switch'
            //   checked={isSSOEnabled}
            //   onChange={handleToggleChange}
            />
            <label htmlFor="displayLocation" className="form-label">
              Copy Employees{' '}
            </label>
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
          <div
            className="form-group"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <SwitchConcent className='input-switch'
            //   checked={isSSOEnabled}
            //   onChange={handleToggleChange}
            />
            <label htmlFor="displayLocation" className="form-label">
              Copy Settings
            </label>
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
          <div
            className="form-group"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <SwitchConcent className='input-switch'
            //   checked={isSSOEnabled}
            //   onChange={handleToggleChange}
            />
            <label htmlFor="displayLocation" className="form-label">
              Copy Payroll Connection
            </label>
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
          <div
            className="form-group"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <SwitchConcent className='input-switch'
            //   checked={isSSOEnabled}
            //   onChange={handleToggleChange}
            />
            <label htmlFor="displayLocation" className="form-label">
              Copy Shift Templates
            </label>
          </div>
        </Grid>
      </Grid>
    </MuiDialog>
  );
};

export default DuplicateDialog;
