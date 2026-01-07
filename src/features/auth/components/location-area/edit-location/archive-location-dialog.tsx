import { FormHelperText, MenuItem, Select } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import ArchiveIcon from '@/assets/ArchiveIcon.svg';
import { SecondaryDialog } from '@/components/ui/secondary-mui-dialog';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { getUserAI } from '@/lib/auth';
import { API_BASE_URL, getData } from '@/services/apiservices';

import FilterCaret from '../../../../../assets/FilterCaret.svg';
import { useRefetchData } from '../../admin-components/admin-store';
import { useArchiveLocation } from '../../api/archive-location';
import { uerLocationDetails } from '../../staff-components/reuseablestores';

interface DeleteOrgansationDialogProps {
  open: boolean;
  onClose: () => void;
  apiCall?: () => void;
}
const ArchiveLocationDialog: React.FC<DeleteOrgansationDialogProps> = ({
  open,
  onClose,
  apiCall = () => {},
}) => {
  const navigate = useNavigate(); // Initialize the navigate function

  const user = getUserAI();
  const { locationDetails } = uerLocationDetails();
  const [inputHide, SetInputHide] = useState<boolean>(true);
  const [allData, setAllData] = useState<any>([]);
  const [selectLocationId, setSelectLocationId] = useState<string>('');
  const { refetchData } = useRefetchData();
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);

  const [isLocationActive, setIsLocationActive] = useState<boolean>(
    allData.length > 0,
  );
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const responseLocation: any = await getData(
          'tenant',
          `/api/Tenant/get-location?TenantID=${user?.tenantId}`,
        );
        const activeLocations = responseLocation.filter(
          (location: any) =>
            !location.isArchived &&
            !location.isDeleted &&
            location.tenantLocationId !== locationDetails?.tenantLocationId,
        );
        setAllData(activeLocations);
        SetInputHide(activeLocations.length > 0);
        setIsLocationActive(activeLocations.length > 0);
        setTimeout(() => {
          setIsDataLoaded(true); // Set data loaded state after fetching
        }, 1000);
      } catch (err: any) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [locationDetails?.tenantLocationId, refetchData]);
  const handleChangeSelect = (e: { target: { name: any; value: any } }) => {
    setSelectLocationId(e.target.value);
    if (e.target.value) {
      setError(false);
    }
  };
  const archiveLocation = useArchiveLocation({
    mutationConfig: {
      onSuccess: () => {
        SetInputHide(true);
        onClose();
        setSelectLocationId('');
        toast.success('Location has been Archived Successfully');
        apiCall();
        navigate('/app/location-area');
      },
    },
  });

  const handleClose = () => {
    SetInputHide(false);
    setError(false);
    setSelectLocationId('');
    onClose();
    setIsDataLoaded(false); // Reset data loaded state when dialog is closed
    // resetLocationDetails(); // Reset location details when dialog is closed
  };

  const handleArchiveLocation = () => {
    // setIsArchivingLoading(true); // Set loading to true
    if (inputHide && !selectLocationId) {
      setError(true);
      return;
    }
    archiveLocation.mutate({
      data: {
        tenantLocationId: locationDetails?.tenantLocationId || '',
        migrateTenantLocationId: inputHide
          ? selectLocationId
          : '00000000-0000-0000-0000-000000000000',
        modifiedBy: user?.id,
      },
      onSettled: () => {
        console.log('Mutation settled');
        // setIsArchivingLoading(false); // Set loading to false after mutation settles
      },
    });
  };

  const allLocationsOptions = allData.map((s: any) => ({
    label: s.locationName,
    value: s.tenantLocationId,
  }));

  return (
    <>
      <SecondaryDialog
        open={open}
        onClose={handleClose}
        body={
          <div className="flex flex-col gap-1 px-2 text-center sm:gap-1 sm:px-4 sm:text-left">
            <p className="mt-2 break-words text-center font-dm text-2xl font-semibold text-gray-900 sm:text-3xl">
              Archive{' '}
              {locationDetails?.locationName
                ? locationDetails?.locationName
                : 'Albert Street PS TheirCare'}
            </p>
            <p className="text-center text-lg font-medium text-gray-900 sm:text-2xl">
              Are you sure you want to archive this location?
            </p>
            {isDataLoaded && (
              <>
                {isLocationActive ? (
                  <p className="text-center text-base text-gray-600">
                    <span className=" text-primaryBlue">2 Employees</span> must
                    be migrated to another location before you can proceed.
                  </p>
                ) : (
                  <FormHelperText
                    sx={{ color: '#222', mt: 2, textAlign: 'center' }}
                  >
                    <strong>
                      You currently don’t have any additional locations set up
                      for migration.
                    </strong>
                    <br />
                    If you'd like to migrate existing data and users to another
                    location before proceeding with the archive, please create a
                    new location first.
                    <br />
                    Alternatively, you may continue with the archive process as
                    is.
                  </FormHelperText>
                )}
              </>
            )}

            {inputHide && isDataLoaded && isLocationActive && (
              <>
                {' '}
                <div className="form-group text-start">
                  <label
                    htmlFor="#text-business-name"
                    style={{ display: 'block' }}
                    className="form-label mb-2 text-start"
                  >
                    Choose a location to migrate employees:
                  </label>

                  <SearchableSelect
                    name="tenantLocationId"
                    options={allLocationsOptions}
                    value={selectLocationId || ''}
                    onChange={handleChangeSelect}
                    error={!!error}
                    placeholder="Select Location"
                    searchConfig={{
                      placeholder: 'Search location',
                    }}
                  />

                  {error && (
                    <FormHelperText error>
                      Please select a location to migrate employees.
                    </FormHelperText>
                  )}
                </div>
                <p
                  onClick={() => SetInputHide(false)}
                  className="mb-2 cursor-pointer text-center text-sm text-primaryBlue underline"
                >
                  Skip I don&apos;t want to migrate my employee to another
                  locations
                </p>
              </>
            )}
          </div>
        }
        icon={ArchiveIcon}
        actions={[
          {
            label: 'No, Cancel',
            onClick: handleClose,
            variant: 'default',
          },
          {
            label: archiveLocation.isPending
              ? 'Loading...'
              : inputHide
                ? 'Are you Sure You want to archive?'
                : 'Ok, Archive It.',
            onClick: handleArchiveLocation,
            variant: 'danger',
            disabled: archiveLocation.isPending,
          },
        ]}
      />
    </>
  );
};

export default ArchiveLocationDialog;
