import React, { useState } from 'react';
import { FormHelperText, Grid } from '@mui/material';
import { Controller } from 'react-hook-form';
import InformationTooltipIcon from './InformationTooltipIcon';
import ControllerTextField from './ControllerTextField';
import LocationIcon from '../../../../../assets/LocationIconNav.svg';
import suburbIcon from '../../../../../assets/suburbIcon.svg';
import postCodeIcon from '../../../../../assets/postCodeIcon.svg';
import { FieldLimits } from '@/constants/fieldLimits';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { CommonFormFieldProps } from './type';
import GoogleAddressAutocomplete from '@/components/ui/GoogleAddressAutocomplete';

const AddLocationField = ({
  control,
  errors,
  stateOptions = [],
  handleGoogleAddress,
}: CommonFormFieldProps) => {
  const [country] = useState('au');
  console.log('errors2');
  return (
    <>
      <h5 className="inner-form-title" style={{ color: '#222222' }}>
        Location information
        <InformationTooltipIcon title="Location information" />
      </h5>
      <div className="form-group">
        <InformationTooltipIcon
          title="Enter Location name"
          labelName="Location Name"
        />
        <ControllerTextField
          name="locationName"
          id="text-business-name"
          type="text"
          color="info"
          size="small"
          control={control}
          errors={errors}
          placeholder="Enter Location name"
          maxLength={100}
          icon={suburbIcon}
          onKeyDown={(e) => {
            if (['<', '>'].includes(e.key)) {
              e.preventDefault();
            }
          }}
        />
      </div>
      <div className="form-group">
        <label
          htmlFor="#business-name"
          className="form-label"
          style={{ color: '#222222' }}
        >
          Search Your Business Address
        </label>
        <GoogleAddressAutocomplete
          apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
          country={country}
          placeholder="Search Address"
          onAddressParsed={handleGoogleAddress || (() => {})}
        />
      </div>
      <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <label
              htmlFor="#address-1"
              className="form-label"
              style={{ color: '#222222' }}
            >
              Address Line 1 <span style={{ color: 'red' }}>*</span>
            </label>
            <ControllerTextField
              name="addressLine1"
              type="text"
              color="info"
              size="small"
              control={control}
              errors={errors}
              placeholder="Enter Address Line 1"
              maxLength={FieldLimits.addressLine1}
              icon={LocationIcon}
              onKeyDown={(e) => {
                if (['<', '>'].includes(e.key)) {
                  e.preventDefault();
                }
              }}
            />
          </div>
        </Grid>

        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <label
              htmlFor="address-2"
              className="form-label"
              style={{ color: '#222222' }}
            >
              Address Line 2
            </label>
            <ControllerTextField
              name="addressLine2"
              type="text"
              color="info"
              size="small"
              control={control}
              errors={errors}
              placeholder="Enter Address Line 2"
              maxLength={FieldLimits.addressLine2}
              icon={LocationIcon}
              onKeyDown={(e) => {
                if (['<', '>'].includes(e.key)) {
                  e.preventDefault();
                }
              }}
            />
          </div>
        </Grid>

        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <label
              htmlFor="#suburb"
              className="form-label"
              style={{ color: '#222222' }}
            >
              Suburb
              <span style={{ color: 'red' }}>*</span>
            </label>
            <ControllerTextField
              name="city"
              type="text"
              color="info"
              size="small"
              control={control}
              errors={errors}
              placeholder="Enter Suburb"
              maxLength={FieldLimits.suburb}
              icon={suburbIcon}
              onKeyDown={(e) => {
                if (['<', '>'].includes(e.key)) {
                  e.preventDefault();
                }
              }}
            />
          </div>
        </Grid>

        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <label
              htmlFor="#business-name"
              className="form-label"
              style={{ color: '#222222' }}
            >
              State <span style={{ color: 'red' }}>*</span>{' '}
            </label>
            <Controller
              name="state"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  name="state"
                  options={stateOptions}
                  value={field.value || ''}
                  onChange={(value) => field.onChange(value)}
                  error={!!errors.state}
                  placeholder="Select State"
                  searchConfig={{
                    placeholder: 'Search state',
                  }}
                />
              )}
            />
            {typeof errors.state?.message === 'string' && (
              <FormHelperText error>{errors.state.message}</FormHelperText>
            )}
          </div>
        </Grid>

        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <label
              htmlFor="#postcode"
              className="form-label"
              style={{ color: '#222222' }}
            >
              Postcode <span style={{ color: 'red' }}>*</span>
            </label>
            <ControllerTextField
              name="postalCode"
              type="number"
              color="info"
              size="small"
              control={control}
              errors={errors}
              placeholder="Enter postcode"
              icon={postCodeIcon}
              onKeyDown={(e) => {
                if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                  e.preventDefault();
                }
              }}
              onInput={(e: React.ChangeEvent<HTMLInputElement>) => {
                const value = e.target.value;
                if (value === '') {
                  e.target.value = '';
                } else {
                  e.target.value = Math.max(0, parseInt(value))
                    .toString()
                    .slice(0, 4);
                }
              }}
            />
          </div>
        </Grid>
      </Grid>
    </>
  );
};

export default AddLocationField;
