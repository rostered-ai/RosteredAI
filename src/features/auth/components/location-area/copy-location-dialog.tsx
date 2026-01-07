import {
  Checkbox,
  Grid2 as Grid,
  MenuItem,
  Select,
  Tooltip,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';

import FilterCaret from '../../../../assets/FilterCaret.svg';

import IconTooltip from '@/assets/IconTooltip.svg';
import { MuiDialog } from '@/components/ui/primary-mui-dialog';

import 'react-phone-input-2/lib/style.css';
import { getUserAI } from '@/lib/auth';
import { API_BASE_URL, getData } from '@/services/apiservices';
import { toast } from 'react-toastify';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';

interface CopyProps {
  open: boolean;
  onClose: () => void;
  locationData: any;
}

const CopyDialog: React.FC<CopyProps> = ({ open, onClose, locationData }) => {
  const user = getUserAI();

  const [allData, setAllData] = useState<any>([]);
  const [fromLocationId, setFromLocationId] = useState<string>(
    locationData?.tenantLocationId,
  );

  const [selectLocationId, setSelectLocationId] = useState<string>('');
  const [toFieldError, setToFieldError] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const responseLocation: any = await getData(
          'tenant',
          `/api/Tenant/get-location?TenantID=${user?.tenantId}`,
        );
        const filteredLocations = responseLocation.filter(
          (loc: any) => !loc.isDeleted && !loc.isArchived,
        );
        setAllData(filteredLocations);
      } catch (err: any) {
        console.error(err);
      }
    })();
  }, []);
  const handleChangeSelect = (e: { target: { name: any; value: any } }) => {
    setSelectLocationId(e.target.value);
    if (e.target.value) {
      setToFieldError(false);
    }
  };

  const allLocationsOptions = allData.map((s: any) => ({
    label: s.locationName,
    value: s.tenantLocationId,
  }));

  const allLocationsToOptions = allData
    .filter((s: any) => s.tenantLocationId !== fromLocationId)
    .map((s: any) => ({
      label: s.locationName,
      value: s.tenantLocationId,
    }));

  return (
    <MuiDialog
      title="Copy Location Settings"
      open={open}
      onClose={onClose}
      actions={[
        { label: 'Cancel', onClick: onClose, variant: 'dark' },
        {
          label: 'Copy Setting',
          onClick: () => {
            if (selectLocationId) {
              setToFieldError(false);
              toast.success('Location settings has been copied.');
              onClose(); // proceed only if valid
            } else {
              setToFieldError(true);
            }
          },
          variant: 'primary',
        },
      ]}
    >
      <Grid
        // sx={{ paddingY: '10px' }}
        container
        rowSpacing={1}
        columnSpacing={{ xs: 1, sm: 2, md: 3 }}
      >
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label className="form-label">
              From <span style={{ color: 'red' }}>*</span>
              <Tooltip title="Enter name of the new location" arrow>
                <span
                  style={{
                    margin: '0px 0px 5px 5px',
                    display: 'inline-block',
                    verticalAlign: 'middle',
                  }}
                >
                  <img
                    src={IconTooltip || '/placeholder.svg'}
                    alt="info-button"
                    style={{ width: '14px', height: '14px' }}
                  />
                </span>
              </Tooltip>
            </label>

            {fromLocationId && allData[0]?.tenantLocationId && (
              <SearchableSelect
                name="fromLocationId"
                options={allLocationsOptions}
                value={fromLocationId || allData[0]?.tenantLocationId || ''}
                onChange={(e: any) => {
                  setFromLocationId(e.target.value);
                  setSelectLocationId(''); // Reset "to" value when "from" changes
                }}
                error={false}
                placeholder="Select from Location"
                searchConfig={{
                  placeholder: 'Search location',
                }}
              />
            )}
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label className="form-label">
              To<span style={{ color: 'red' }}>*</span>
              <Tooltip title="From Location" arrow>
                <span
                  style={{
                    margin: '0px 0px 5px 5px',
                    display: 'inline-block',
                    verticalAlign: 'middle',
                  }}
                >
                  <img
                    src={IconTooltip || '/placeholder.svg'}
                    alt="info-button"
                    style={{ width: '16px', height: '16px' }}
                  />
                </span>
              </Tooltip>
            </label>

            <SearchableSelect
              name="tenantLocationId"
              options={allLocationsToOptions}
              value={selectLocationId || ''}
              onChange={handleChangeSelect}
              error={!!toFieldError}
              placeholder=" Select Location"
              searchConfig={{
                placeholder: 'Search location',
              }}
            />

            {toFieldError && (
              <Typography color="error" fontSize={12} marginTop={0.5}>
                Please select the location.
              </Typography>
            )}
          </div>
        </Grid>

        <div className="flex flex-col gap-1">
          {' '}
          <Typography
            sx={{ fontSize: '20px', fontWeight: '600', fontFamily: 'DM Sans' }}
          >
            Setting
          </Typography>
          <div className="-ml-2 flex items-center">
            {' '}
            <Checkbox
              color="primary"
              // checked={
              //   selectedFilters[currentFilter!]?.includes(option) || false
              // }
              icon={
                <img
                  src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                  alt="unchecked"
                  style={{ width: 20, height: 20 }}
                />
              }
              checkedIcon={
                <img
                  src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                  alt="checked"
                  style={{ width: 20, height: 20 }}
                />
              }
            />
            <label htmlFor="displayLocation" className="text-base">
              Operation Hours
            </label>
          </div>
          <div className="-ml-2 flex items-center ">
            {' '}
            <Checkbox
              color="primary"
              // checked={
              //   selectedFilters[currentFilter!]?.includes(option) || false
              // }
              icon={
                <img
                  src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                  alt="unchecked"
                  style={{ width: 20, height: 20 }}
                />
              }
              checkedIcon={
                <img
                  src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                  alt="checked"
                  style={{ width: 20, height: 20 }}
                />
              }
            />
            <label htmlFor="displayLocation" className="text-base">
              Scheduling
            </label>
          </div>
          <div className="-ml-2 flex items-center ">
            {' '}
            <Checkbox
              color="primary"
              // checked={
              //   selectedFilters[currentFilter!]?.includes(option) || false
              // }
              icon={
                <img
                  src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                  alt="unchecked"
                  style={{ width: 20, height: 20 }}
                />
              }
              checkedIcon={
                <img
                  src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                  alt="checked"
                  style={{ width: 20, height: 20 }}
                />
              }
            />
            <label htmlFor="displayLocation" className="text-base">
              Timesheets
            </label>
          </div>
        </div>
      </Grid>
    </MuiDialog>
  );
};

export default CopyDialog;
