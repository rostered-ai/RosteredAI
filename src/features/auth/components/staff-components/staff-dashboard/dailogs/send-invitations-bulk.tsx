import {
  Grid2 as Grid,
  MenuItem,
  Select,
  FormHelperText,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';

import FilterCaret from '../../../../../../assets/FilterCaret.svg';
import { getUserAI } from '@/lib/auth';
import { getData } from '@/services/apiservices';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { StaffType } from '@/types/admin-components-types';
import DeleteIcon from '@/assets/deleteIcon.svg';
import { capitalizeFirstLetter } from '@/utils/format';

interface SendInvitationProps {
  open: boolean;
  onClose: (isReset?: boolean) => void;
  bulkIds?: string[];
  usersData: StaffType[];
}

const SendInvitationBulk: React.FC<SendInvitationProps> = ({
  open,
  onClose,
  bulkIds,
  usersData,
}) => {
  const userId = getUserAI();
  const [staffList, setStaffList] = useState<StaffType[]>(usersData);
  const [locations, setLocations] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [locationError, setLocationError] = useState<string>('');

  useEffect(() => {
    if (!open || !bulkIds || bulkIds.length === 0) return;

    const fetchData = async () => {
      try {
        const responseLocations: any = await getData(
          'tenant',
          `/api/Tenant/get-location?TenantID=${userId?.tenantId}`,
        );
        setLocations(responseLocations || []);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };
    setStaffList(usersData);
    fetchData();
  }, [open, bulkIds]);

  const handleSave = () => {
    if (!selectedLocation) {
      setLocationError('Please select a location');
      return;
    }
    setLocationError('');
    handleClose(true);
  };

  const handleRemove = (id: number) => {
    if (staffList.length > 1) {
      setStaffList(staffList.filter((i) => i.tblStaffId !== id));
    }
  };

  const handleClose = (isReset = false) => {
    setLocationError('');
    setSelectedLocation('');
    setStaffList([]);
    onClose(isReset);
  };
  return (
    <PrimaryOffCanvas
      title="Invite Team members"
      open={open}
      width="base"
      onClose={() => handleClose()}
      actions={[
        { label: 'Cancel', onClick: () => onClose(), variant: 'dark' },
        {
          label: 'Send Invites',
          onClick: handleSave,
          variant: 'primary',
        },
      ]}
    >
      <div className="form-container">
        <Grid
          container
          sx={{ paddingX: 2, paddingY: 1 }}
          rowSpacing={1}
          columnSpacing={{ xs: 1, sm: 2, md: 3 }}
        >
          <Grid size={{ xs: 12 }}>
            <div className="form-group text-start">
              <label
                htmlFor="#text-business-name"
                style={{ display: 'block' }}
                className="form-label mb-2 text-start"
              >
                Training
              </label>
              <Select
                type="text"
                color="info"
                displayEmpty
                sx={{
                  height: '50px',
                  borderRadius: 2,
                  marginTop: 1,
                  '& .MuiInputBase-root': {
                    borderRadius: '10px',
                  },
                }}
                className="select-button"
                size="small"
                name="location"
                value={selectedLocation}
                onChange={(e) => {
                  setSelectedLocation(e.target.value);
                }}
                error={!!locationError} // ✅ Error highlighting
                IconComponent={(props) => (
                  <button {...props} onClick={(e) => e.stopPropagation()}>
                    <img
                      src={FilterCaret}
                      alt="dropdown"
                      style={{ cursor: 'pointer' }}
                    />
                  </button>
                )}
                MenuProps={{
                  PaperProps: {
                    style: {
                      zIndex: 1500,
                      maxHeight: '300px', // Adjust the height as needed
                      overflowY: 'auto', // Enable vertical scrolling
                    },
                  },
                }}
              >
                <MenuItem value="" disabled>
                  Select Training
                </MenuItem>
                {locations.map((value: any, index: any) => (
                  <MenuItem key={index} value={value.tenantLocationId}>
                    {value.locationName}
                  </MenuItem>
                ))}
              </Select>
            </div>
          </Grid>
          <Typography
            sx={{ color: '#222222', fontSize: 16, fontFamily: 'DM Sans' }}
          >
            {staffList.length} Team members are selected
          </Typography>
          {staffList?.map((i) => (
            <Grid key={i.tblStaffId} size={{ xs: 12 }}>
              <div className="bg-lightBlue flex justify-between items-center p-4 rounded-xl border border-[#CAF1FF]">
                <div className="flex flex-col gap-1">
                  <p className="font-medium text-lg">
                    {capitalizeFirstLetter(i?.firstName)}{' '}
                    {capitalizeFirstLetter(i?.lastName)}
                  </p>
                  <div className="flex gap-2 items-center text-sm text-[#222222]">
                    <p>{capitalizeFirstLetter(i?.permissionLevel)}</p>{' '}
                    <div className="bg-primaryBlue size-1.5 rounded-full"></div>{' '}
                    <p>{i?.mobileNumber}</p>{' '}
                    <div className="bg-primaryBlue size-1.5 rounded-full"></div>{' '}
                    <p>{i?.emailAddress}</p>
                  </div>
                </div>
                {staffList.length > 1 && (
                  <div>
                    <button
                      onClick={() => handleRemove(i?.tblStaffId)}
                      className="btn btn-outline-danger btn-small copy-btn"
                    >
                      <img src={DeleteIcon} alt="delete-icon" />
                    </button>
                  </div>
                )}
              </div>
            </Grid>
          ))}
        </Grid>
      </div>
    </PrimaryOffCanvas>
  );
};

export default SendInvitationBulk;
