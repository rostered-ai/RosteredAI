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
import { API_BASE_URL, getData } from '@/services/apiservices';
import OffBannerStaffListingRemoveIcon from '../../../../../../assets/OffBannerStaffListingRemoveIcon.svg';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { StaffType } from '@/types/admin-components-types';
import DeleteIcon from '@/assets/deleteIcon.svg';
import { capitalizeFirstLetter } from '@/utils/format';
import { useAddLocation } from '../api/add-location';
import { toast } from 'react-toastify';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';

interface AddLocationsProps {
  open: boolean;
  onClose: (isReset?: boolean) => void;
  bulkIds?: string[];
  usersData: StaffType[];
}

const AddLocations: React.FC<AddLocationsProps> = ({
  open,
  onClose,
  bulkIds,
  usersData,
}) => {
  const userId = getUserAI();
  const [staffList, setStaffList] = useState<StaffType[]>(usersData);
  const [locations, setLocations] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<any>(null);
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

  // ✅ New Save handler with validation
  const addLocation = useAddLocation({
    mutationConfig: {
      onSuccess: () => {
        toast.success('Add Location Successfully.');
        handleClose(true);
      },
      onError: () => {},
    },
  });
  const handleSave = () => {
    if (!selectedLocation) {
      setLocationError('Please select a location');
      return;
    }
    setLocationError('');
    addLocation.mutate({
      data: {
        tenantId: userId?.tenantId,
        locationId: selectedLocation.tenantLocationId,
        locationName: selectedLocation.locationName,
        bulkStaffId: bulkIds?.join(','),
        modifiedBy: userId?.id,
      },
    });
    // TODO: Submit logic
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
  const locationOptions = locations.map((item) => ({
    label: item.locationName,
    value: item.tenantLocationId,
  }));
  return (
    <PrimaryOffCanvas
      title="Add Location"
      open={open}
      width="base"
      onClose={() => handleClose()}
      actions={[
        { label: 'Cancel', onClick: () => onClose(), variant: 'dark' },
        {
          label: addLocation.isPending ? 'Adding' : 'Add',
          onClick: handleSave, // ✅ Use new save function
          variant: 'primary',
          disabled: addLocation.isPending,
        },
      ]}
    >
      <div className="form-container">
        <Grid
          container
          sx={{ paddingY: 1 }}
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
                Location
              </label>
              <SearchableSelect
                name="location"
                options={locationOptions}
                value={selectedLocation?.tenantLocationId || ''}
                onChange={(e) => {
                  const selected = locations?.find(
                    (loc) => loc.tenantLocationId === e.target.value,
                  );
                  setSelectedLocation(selected);
                  setLocationError('');
                }}
                error={!!locationError} // ✅ Error highlighting
                placeholder="Select Location"
                className="select-button bg-white"
                searchConfig={{
                  placeholder: `Search Location`,
                }}
              />
              {locationError && (
                <FormHelperText error>{locationError}</FormHelperText>
              )}
            </div>
          </Grid>
          <Typography
            sx={{ color: '#222222', fontSize: 16, fontFamily: 'DM Sans' }}
          >
            {staffList.length} Team members are selected
          </Typography>
          {staffList?.map((i) => (
            <Grid
              key={i.tblStaffId}
              size={{ xs: 12 }}
              sx={{ marginTop: '4px' }}
            >
              <div className="bg-lightBlue flex justify-between items-center p-4 rounded-xl border border-[#CAF1FF]">
                <div className="flex flex-col gap-1">
                  <p className="font-medium text-lg">
                    {capitalizeFirstLetter(i?.firstName)}{' '}
                    {capitalizeFirstLetter(i?.lastName)}
                  </p>
                  <div className="flex gap-2 items-center text-sm text-[#222222]">
                    <p>{capitalizeFirstLetter(i?.permissionLevel)}</p>{' '}
                    <div className="bg-primaryBlue size-1.5 rounded-full"></div>{' '}
                    <p>+{i?.mobileNumber}</p>{' '}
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

export default AddLocations;
