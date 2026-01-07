import { FormHelperText, TextField } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import DeleteLocation from '@/assets/DeleteLocation.svg';
import { SecondaryDialog } from '@/components/ui/secondary-mui-dialog';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { getUserAI } from '@/lib/auth';
import { getData } from '@/services/apiservices';

import { useRefetchData } from '../../admin-components/admin-store';
import { useDeleteLocation } from '../../api/delete-location';
import { uerLocationDetails } from '../../staff-components/reuseablestores';
import { useLocationDataFetcher } from '@/hooks/useLocationDataFetcher';
import { use } from 'chai';

interface DeleteOrgansationDialogProps {
  open: boolean;
  onClose: () => void;
}
const DeleteLocationDialog: React.FC<DeleteOrgansationDialogProps> = ({
  open,
  onClose,
}) => {
  const user = getUserAI();
  const [allData, setAllData] = useState<any>([]);
  const [selectLocationId, setSelectLocationId] = useState<string>('');
  const [inputHide, SetInputHide] = useState<boolean>(true);
  const [error, setError] = useState(false);
  const { locationDetails } = uerLocationDetails();
  const { refetchData, setRefetchData } = useRefetchData();

  const [deleteText, setDeleteText] = useState('');
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDeleteText(event.target.value);
  };
  const isDeleteConfirmed = deleteText.trim() === 'DELETE';
  const navigate = useNavigate(); // Initialize the navigate function

  const [loading, setLoading] = useState<boolean>(false);

  const [isLocationActive, setIsLocationActive] = useState<boolean>(
    allData.length > 0,
  );
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  const { fetchAndUpdateLocationData } = useLocationDataFetcher();

  useEffect(() => {
    (async () => {
      try {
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
  }, [locationDetails?.tenantLocationId]);

  const handleChangeSelect = (e: { target: { name: any; value: any } }) => {
    setSelectLocationId(e.target.value);
    if (e.target.value) {
      setError(false);
    }
  };
  const deleteLocation = useDeleteLocation({
    mutationConfig: {
      onSuccess: async () => {
        await handleClose();
        await toast.success('Your location has been deleted successfully.');
        await setRefetchData();
        await fetchAndUpdateLocationData();
      },
    },
  });

  const handleDeleteLocation = async () => {
    if (inputHide && !selectLocationId) {
      setError(true);
      return;
    }

    deleteLocation.mutate({
      data: {
        tenantLocationId: locationDetails?.tenantLocationId || null,
        migrateTenantLocationId:
          selectLocationId || '00000000-0000-0000-0000-000000000000',
        modifiedBy: user?.id,
      },
    });
  };
  const handleClose = () => {
    SetInputHide(true);
    setError(false);
    setSelectLocationId('');
    setDeleteText('');
    onClose();
    setIsDataLoaded(false);
  };

  const allLocationsOptions = allData.map((s: any) => ({
    label: s.locationName,
    value: s.tenantLocationId,
  }));

  return (
    <div>
      <SecondaryDialog
        open={open}
        onClose={handleClose}
        body={
          <div className="flex flex-col gap-1 px-2 text-center sm:gap-1 sm:px-4 sm:text-left">
            <p className="mt-2 break-words text-center font-dm text-2xl font-semibold text-gray-900 sm:text-3xl">
              Delete{' '}
              {locationDetails?.locationName
                ? locationDetails?.locationName
                : 'Albert Street PS TheirCare'}
            </p>
            <p className="text-center text-lg font-medium text-gray-900 sm:text-2xl">
              Are you sure you want to Delete this location?
            </p>

            {isDataLoaded && (
              <>
                {isLocationActive ? (
                  <p className="text-center text-base text-gray-600">
                    <span className=" text-primaryBlue">3 Employees</span>{' '}
                    {inputHide
                      ? 'must be migrated to another location before you can proceed.'
                      : 'will be deleted'}
                  </p>
                ) : (
                  <>
                    <p className="text-center text-base text-gray-600">
                      <span className=" text-primaryBlue">3 Employees</span>{' '}
                      will be deleted
                    </p>
                    <FormHelperText
                      sx={{ color: '#222', mt: 2, textAlign: 'center' }}
                    >
                      <strong>
                        You currently don’t have any additional locations set up
                        for migration.
                      </strong>
                      <br />
                      If you'd like to migrate existing data and users to
                      another location before proceeding with the delete, please
                      create a new location first.
                      <br />
                      Alternatively, you may continue with the delete process as
                      is.
                    </FormHelperText>
                  </>
                )}
              </>
            )}

            {inputHide ? (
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
                    isLoading={loading}
                    placeholder="Select Location"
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
            ) : (
              <div className="mt-2 flex w-full flex-col px-8 pt-2">
                <label className="mb-1 text-start font-dm text-sm font-medium text-dark">
                  Type 'DELETE' to confirm
                  <span className="text-red-500">*</span>
                </label>
                <TextField
                  fullWidth
                  type="text"
                  color="info"
                  autoComplete="off"
                  placeholder="Enter DELETE"
                  size="small"
                  name="deleteText"
                  value={deleteText}
                  onChange={handleInputChange}
                  sx={{
                    borderRadius: '8px',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      fontSize: '14px',
                      padding: '6px',
                      background: '#Fffff',
                    },
                    '& .MuiInputLabel-root': {
                      fontSize: '14px',
                    },
                  }}
                />
              </div>
            )}
          </div>
        }
        icon={DeleteLocation}
        actions={[
          {
            label: 'No, Cancel',
            onClick: handleClose,
            variant: 'default',
          },
          {
            label: deleteLocation.isPending ? 'Loading...' : 'Yes, Delete It',
            onClick: handleDeleteLocation,
            disabled:
              (!inputHide && !isDeleteConfirmed) || deleteLocation.isPending,
            variant: 'danger',
          },
        ]}
      />
    </div>
  );
};

export default DeleteLocationDialog;
