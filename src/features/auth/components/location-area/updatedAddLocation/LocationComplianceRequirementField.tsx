import React, { useState } from 'react';
import { Grid, TextField, InputAdornment } from '@mui/material';
import InformationTooltipIcon, {
  InformationTooltipWithoutAsterisk,
} from './InformationTooltipIcon';
import { LocationComplianceFormFieldProps } from './type';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { Controller, useWatch } from 'react-hook-form';
import { DeleteConfirmationDialog } from '../edit-location/delete-confirmation-dialog';
import QualificationComponent from './QualificationComponent';
import QualificationListingComponent from './QualificationListingComponent';
import AddStaffRatio from './AddStaffRatio';
import multiUserIcon from '../../../../../assets/multiUserIcon.svg';
import { LocationFormValues } from './validationSchema';
import MultiSelectDropdown from '@/components/ui/MultiSelectDropdown/MultiSelectDropdown';
import MultiSelectSearch from '@/components/ui/StateSelectWithSearch/MultiSelectSearch';

interface Industry {
  name: string;
  id: number;
}

const industries: Industry[] = [
  { name: 'Technology', id: 1 },
  { name: 'Healthcare', id: 2 },
  { name: 'Finance', id: 3 },
  { name: 'Education', id: 4 },
  { name: 'Construction', id: 5 },
  { name: 'Marketing', id: 6 },
  { name: 'Manufacturing', id: 7 },
  { name: 'Retail', id: 8 },
  { name: 'Legal', id: 9 },
  { name: 'Energy', id: 10 },
  { name: 'Hospitality', id: 11 },
  { name: 'Transportation', id: 12 },
];

const awardOptions = [
  { label: 'Excellence in Innovation', value: 'excellence-innovation' },
  { label: 'Best Customer Service', value: 'best-customer-service' },
  {
    label: 'Environmental Sustainability',
    value: 'environmental-sustainability',
  },
  { label: 'Industry Leadership', value: 'industry-leadership' },
  { label: 'Employee Development', value: 'employee-development' },
  { label: 'Quality Assurance', value: 'quality-assurance' },
  { label: 'Safety Excellence', value: 'safety-excellence' },
  { label: 'Community Impact', value: 'community-impact' },
  { label: 'Technology Integration', value: 'technology-integration' },
  { label: 'Operational Excellence', value: 'operational-excellence' },
];

const LocationComplianceRequirementField = ({
  selectedQualification,
  setSelectedQualification,
  errors,
  control,
  fields,
  append,
  remove,
  setValue,
  getValues,
  trigger,
}: LocationComplianceFormFieldProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  console.log('errors4');
  return (
    <>
      <h5 className="inner-form-title">
        Location Compliance Requirement{' '}
        <InformationTooltipIcon title="Location Compliance Requirement" />
      </h5>
      <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
        <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
          <div className="form-group">
            <InformationTooltipWithoutAsterisk
              title="Industry"
              labelName="Industry"
            />
            <Controller
              name="industry"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  {...field}
                  options={industries.map((s: any) => ({
                    label: s.name,
                    value: s.name,
                  }))}
                  value={field.value || ''}
                  onChange={(val) => field.onChange(val)}
                  error={!!errors.industry}
                  placeholder="Select Industry"
                  required={false}
                  searchConfig={{
                    placeholder: 'Search industry',
                  }}
                />
              )}
            />
          </div>
        </Grid>
        <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
          <div className="form-group">
            <InformationTooltipWithoutAsterisk
              title="Awards Applicable"
              labelName="Awards Applicable"
            />
            <Controller
              name="awardsApplicable"
              control={control}
              render={({ field }) => (
                <MultiSelectSearch
                  name="awardsApplicable"
                  options={awardOptions}
                  value={field.value || []}
                  onChange={(selectedArr) => {
                    const uniqueArr = Array.isArray(selectedArr)
                      ? Array.from(new Set(selectedArr.filter(Boolean)))
                      : [];
                    field.onChange(uniqueArr);
                  }}
                  searchConfig={{
                    placeholder: 'Search Awards',
                    maxHeight: 250,
                    fontColor: '#222',
                    fontWeight: 500,
                    selectBoxHeight: '20px',
                    maxLength: 40,
                  }}
                  error={!!errors.awardsApplicable}
                />
              )}
            />
          </div>
        </Grid>
        <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
          <InformationTooltipWithoutAsterisk
            title="Location Capacity"
            labelName="Location Capacity"
          />
          <div className="form-group">
            <Controller
              name="locationCapacity"
              control={control}
              render={({ field }) => {
                const isEmpty =
                  field.value === undefined ||
                  field.value === null ||
                  (typeof field.value === 'string' && field.value === '');
                const showError = !!errors.locationCapacity && !isEmpty;
                const value =
                  field.value === undefined || field.value === null
                    ? ''
                    : String(field.value);
                return (
                  <TextField
                    {...field}
                    value={value}
                    placeholder="Enter location capacity"
                    type="text"
                    color="info"
                    size="small"
                    fullWidth
                    error={showError}
                    helperText={
                      showError
                        ? errors.locationCapacity?.message?.toString()
                        : ''
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/^\d*$/.test(val)) {
                        field.onChange(val === '' ? undefined : val);
                      }
                    }}
                    slotProps={{
                      input: {
                        inputProps: {
                          maxLength: 100,
                          pattern: '\\d*',
                        },
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="icon" src={multiUserIcon} />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                );
              }}
            />
          </div>
        </Grid>
      </Grid>
      <h6 className="form-group-title" style={{ color: '#222222' }}>
        Minimum Staff Ratio (Under the Roof Ratio)
      </h6>
      <AddStaffRatio
        errors={errors}
        control={control}
        fields={fields}
        remove={remove}
        append={append}
        trigger={trigger}
      />

      <h6 className="form-group-title" style={{ color: '#222222' }}>
        Qualification Requirements (Under the Roof)
      </h6>
      <div className="form-group">
        <h6 className="form-label" style={{ color: '#222222' }}>
          Qualification
        </h6>
        <QualificationComponent<LocationFormValues>
          anchorEl={anchorEl}
          setAnchorEl={setAnchorEl}
          selectedQualification={selectedQualification}
          setSelectedQualification={setSelectedQualification}
          control={control}
          setValue={setValue}
          getValues={getValues}
        />
      </div>

      <QualificationListingComponent
        control={control}
        errors={errors}
        selectedQualification={selectedQualification}
      />

      <DeleteConfirmationDialog open={false} onClose={() => {}} areaId={0} />
    </>
  );
};

export default LocationComplianceRequirementField;
