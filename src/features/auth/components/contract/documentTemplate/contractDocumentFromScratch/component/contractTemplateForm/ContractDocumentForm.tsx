import React, { useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import ControllerTextField from '../../../../../location-area/updatedAddLocation/ControllerTextField';
import {
  Checkbox,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  Grid2 as Grid,
  TextareaAutosize,
} from '@mui/material';
import { FieldLimits } from '@/constants/fieldLimits';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import ColorPickerTextField from '@/components/ui/color-picker/colorpickertextfield';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import DeleteTagIcons from '@/assets/DeleteTagIcons.svg';
import InformationTooltipIcon from '../../../../../location-area/updatedAddLocation/InformationTooltipIcon';
import { CommonFormFieldProps } from '../../type';
import { ContractDocumentFormValues } from '../../validationSchema';
import dayjs from 'dayjs';
import AreaSelector from '@/components/ui/StateSelectWithSearch/AreaSelector';
import CalendarIcon from '@/components/ui/Icon/CalendarIcon';
import MultiFileUploaderCard from '@/components/ui/logo-uploader/variants/MultiFileUploaderCard';
import { FileNameWithIcon } from '@/components/ui/logo-uploader/FileNameWithIcon';
import MultiSelectDropdownChip from '@/components/ui/MultiSelectDropdown/MultiSelectDropdownChip';

const useCaseList = [
  {
    label: 'When onboarding staff',
    value: 1,
  },
  {
    label: `When updating an employee's employment conditions`,
    value: 2,
  },
  {
    label: 'Both',
    value: 3,
  },
];

const ContractDocumentForm = ({
  employementTypes,
  departmentRoles,
  selectedEmploymentTypesList,
  selectedDepartmentRolesList,
  areas,
  isPdf,
  fileName = null,
  handleFile,
  handleLocationArea,
  setSelectedEmploymentTypesList,
  setSelectedDepartmentRolesList,
}: CommonFormFieldProps) => {
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<ContractDocumentFormValues>();

  const [duplicateTag, setDuplicateTag] = useState('');
  const [isDuplicateTag, setIsDuplicateTag] = useState(false);
  const [color, setColor] = useState('#FFF3E0');
  const [employmentTypesAnchorEl, setEmploymentTypesAnchorEl] =
    useState<null | HTMLElement>(null);
  const [departmentRolesAnchorEl, setDepartmentRolesAnchorEl] =
    useState<null | HTMLElement>(null);
  const [selectedEmploymentTypes, setSelectedEmploymentTypes] = useState<
    { label: string; value: any }[]
  >(selectedEmploymentTypesList);
  const [selectedDepartmentRoles, setSelectedDepartmentRoles] = useState<
    { label: string; value: any }[]
  >(selectedDepartmentRolesList);

  const handleRemove = (
    event: React.MouseEvent,
    index: number,
    fieldValue: { tag: string; color: string }[],
  ) => {
    event.preventDefault();
    const updated = fieldValue.filter((_, i) => i !== index);
    setValue('tags', updated, { shouldValidate: true });
    setDuplicateTag('');
    setIsDuplicateTag(false);
  };

  const handleEmploymentTypesChange = (
    newValue: React.SetStateAction<{ label: string; value: any }[]>,
  ) => {
    const resolvedValue =
      typeof newValue === 'function'
        ? newValue(selectedEmploymentTypes)
        : newValue;
    setSelectedEmploymentTypesList(resolvedValue);
    setSelectedEmploymentTypes(resolvedValue);
    setValue(
      'employmentTypes',
      resolvedValue.map((item) => item.value).join(','),
      { shouldValidate: true },
    );
  };

  const handleDepartmentRolesChange = (
    newValue: React.SetStateAction<{ label: string; value: any }[]>,
  ) => {
    const resolvedValue =
      typeof newValue === 'function'
        ? newValue(selectedDepartmentRoles)
        : newValue;
    setSelectedDepartmentRolesList(resolvedValue);
    setSelectedDepartmentRoles(resolvedValue);
    setValue(
      'departmentRoles',
      resolvedValue.map((item) => item.value).join(','),
      { shouldValidate: true },
    );
  };

  return (
    <div className="form-container">
      <div className="inner-form-section">
        {isPdf && fileName === null && (
          <div className="form-group">
            <Controller
              name="File"
              control={control}
              defaultValue={null} // make sure RHF tracks it
              render={({ field }) => (
                <MultiFileUploaderCard
                  savedFiles={field.value ? [field.value] : []}
                  maxFiles={1}
                  onChange={(files) => {
                    handleFile(files);
                    const file = files?.[0] || null;
                    field.onChange(file); // update RHF state
                  }}
                  onRemove={() => {
                    field.onChange(null); // update RHF state
                  }}
                  isRemoveOnly={true}
                  placeholder="Upload File"
                  text="Restrict to .pdf only (max size 10MB)"
                />
              )}
            />
            {errors.File && (
              <FormHelperText error>
                {errors.File.message as string}
              </FormHelperText>
            )}
          </div>
        )}

        {isPdf && fileName !== null && (
          <div className="form-group">
            <label
              htmlFor="#address-1"
              className="form-label"
              style={{ color: '#222222', marginBottom: '0' }}
            >
              Uploaded File <span style={{ color: 'red' }}>*</span>
            </label>
            <FileNameWithIcon fileName={fileName} />
          </div>
        )}
        <div className="form-group">
          <label
            htmlFor="#address-1"
            className="form-label"
            style={{ color: '#222222' }}
          >
            Template Name <span style={{ color: 'red' }}>*</span>
          </label>
          <ControllerTextField
            name="templateName"
            id="text-template-name"
            type="text"
            color="info"
            size="small"
            control={control}
            errors={errors}
            placeholder="Enter the name of contract"
            maxLength={100}
            onKeyDown={(e) => {
              if (['<', '>'].includes(e.key)) {
                e.preventDefault();
              }
            }}
          />
        </div>
        <div className="form-group">
          <label
            htmlFor="#address-1"
            className="form-label"
            style={{ color: '#222222' }}
          >
            Description{' '}
          </label>
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextareaAutosize
                name="description"
                minRows={3}
                value={field.value || ''}
                onChange={(value) => field.onChange(value)}
                className="custom-leave-textarea autosize-textarea"
                maxLength={FieldLimits.contractDescription}
                placeholder="Enter Description"
              />
            )}
          />
        </div>
        <div className="form-group">
          <label
            htmlFor="#address-1"
            className="form-label"
            style={{ color: '#222222' }}
          >
            Employment Type <span style={{ color: 'red' }}>*</span>
          </label>
          <Controller
            name="employmentTypes"
            control={control}
            render={({ field }) => (
              <MultiSelectDropdownChip
                anchorEl={employmentTypesAnchorEl}
                setAnchorEl={setEmploymentTypesAnchorEl}
                selectedQualification={selectedEmploymentTypes}
                setSelectedQualification={handleEmploymentTypesChange}
                options={employementTypes}
                title="Select Employment Type"
                searchTitle="Search Employment Type"
                error={!!errors.employmentTypes}
                inputPlaceholder="Select Employment Type"
              />
            )}
          />
          {typeof errors.employmentTypes?.message === 'string' && (
            <FormHelperText error>
              {errors.employmentTypes.message}
            </FormHelperText>
          )}
        </div>
        <div className="form-group">
          <label
            htmlFor="#address-1"
            className="form-label"
            style={{ color: '#222222' }}
          >
            Department & Role <span style={{ color: 'red' }}>*</span>
          </label>
          <Controller
            name="departmentRoles"
            control={control}
            render={({ field }) => (
              <MultiSelectDropdownChip
                anchorEl={departmentRolesAnchorEl}
                setAnchorEl={setDepartmentRolesAnchorEl}
                selectedQualification={selectedDepartmentRoles}
                setSelectedQualification={handleDepartmentRolesChange}
                options={departmentRoles}
                title="Select Department & Role"
                searchTitle="Search Department & Role"
                error={!!errors.departmentRoles}
                inputPlaceholder="Select Department & Role"
              />
            )}
          />
          {typeof errors.departmentRoles?.message === 'string' && (
            <FormHelperText error>
              {errors.departmentRoles.message}
            </FormHelperText>
          )}
        </div>
        <div className="form-group">
          <InformationTooltipIcon
            title="Add Tags with Colours"
            labelName="Add Tags with Colours"
          />
          <Controller
            name="tags"
            control={control}
            render={({ field }) => {
              let errorMessage = '';

              if (typeof errors.tags?.message === 'string') {
                errorMessage = errors.tags.message;
              } else if (isDuplicateTag) {
                errorMessage = `${duplicateTag} tag already exists. Please choose a different tag.`;
              }
              return (
                <>
                  <ColorPickerTextField
                    color={color}
                    setColor={setColor}
                    setAllvalue={(
                      newValuesOrUpdater:
                        | { tag: string; color: string }[]
                        | ((
                            prev: { tag: string; color: string }[],
                          ) => { tag: string; color: string }[]),
                    ) => {
                      const prevValues = field.value ?? [];

                      const resolvedNewValues =
                        typeof newValuesOrUpdater === 'function'
                          ? newValuesOrUpdater(prevValues)
                          : newValuesOrUpdater;

                      if (
                        resolvedNewValues.length === 0 ||
                        resolvedNewValues.length <= prevValues.length
                      ) {
                        return;
                      }

                      const newTag =
                        resolvedNewValues[resolvedNewValues.length - 1];
                      if (!newTag?.tag?.trim()) return;

                      const isDuplicate = prevValues.some(
                        (item) =>
                          item.tag.toLowerCase().trim() ===
                          newTag.tag?.toLowerCase().trim(),
                      );

                      if (isDuplicate) {
                        setDuplicateTag(newTag.tag);
                        setIsDuplicateTag(true);
                      } else {
                        setIsDuplicateTag(false);
                        const updatedTags = [...prevValues, newTag];
                        setValue('tags', updatedTags, { shouldValidate: true });
                      }
                    }}
                    placeholder="Add Tag and Select Colour"
                    helperText={false}
                    errorMessage={errorMessage}
                  />
                  <Grid container spacing={1}>
                    {(field.value ?? []).map((value: any, index: any) => (
                      <Grid key={value.tag}>
                        <div
                          style={{
                            backgroundColor: value.color,
                          }}
                          className="mx-1 mt-2 flex items-center  gap-2 rounded-3xl p-1 pl-4 "
                        >
                          {value.tag}{' '}
                          <button
                            className="rounded-full bg-white p-1 py-1.5"
                            onClick={(event: any) =>
                              handleRemove(event, index, field.value ?? [])
                            }
                          >
                            <img
                              className="size-4"
                              src={DeleteTagIcons}
                              alt="delete-icon"
                            />
                          </button>
                        </div>
                      </Grid>
                    ))}
                  </Grid>
                </>
              );
            }}
          />
        </div>
        <div className="form-group">
          <label
            htmlFor="#address-1"
            className="form-label"
            style={{ color: '#222222' }}
          >
            Effective From Date{' '}
            <InformationTooltipIcon title="Effective From Date" />
          </label>
          <Controller
            name="effectiveFromDate"
            control={control}
            render={({ field }) => (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  name="effectiveFromDate"
                  format="DD-MM-YYYY"
                  value={field.value ? dayjs(field.value) : null}
                  onChange={(value) =>
                    field.onChange(value ? value.toDate() : null)
                  }
                  slots={{ openPickerIcon: CalendarIcon }}
                  slotProps={{
                    textField: {
                      placeholder: 'Employment From date',
                    },
                    popper: {
                      sx: {
                        '& .MuiMultiSectionDigitalClockSection-root': {
                          minWidth: 80,
                        },
                      },
                    },
                  }}
                />
              </LocalizationProvider>
            )}
          />
        </div>
        <div className="form-group" style={{ marginBottom: '5px' }}>
          <InformationTooltipIcon
            title="Areas/Location"
            labelName="Areas/Location"
            isRequired={false}
          />
          <Controller
            name="areas"
            control={control}
            render={({ field }) => (
              <AreaSelector
                allArea={areas}
                onChange={(value) => field.onChange(value)}
                getHierarchicalChangeID={(hierarchical) => {
                  handleLocationArea(hierarchical);
                }}
                value={field.value || []}
                placeholder="Select Area/Location"
                placeholderSearch="Search Area/Location"
              />
            )}
          />
        </div>
        <div className="form-group" style={{ marginBottom: '8px' }}>
          <label
            htmlFor="#address-1"
            className="form-label"
            style={{ color: '#7a7e80', fontSize: '14px' }}
          >
            If none are selected, this document will be available to all areas
          </label>
        </div>
        <div className="form-group" style={{ marginBottom: '8px' }}>
          <label
            htmlFor="#useCase"
            className="form-label"
            style={{ color: '#222222' }}
          >
            When would you like to use this template?{' '}
            <span style={{ color: 'red' }}>*</span>
          </label>
          <Controller
            name="useCase"
            control={control}
            render={({ field }) => (
              <SearchableSelect
                name="useCase"
                options={useCaseList}
                value={field.value || ''}
                onChange={(value) => field.onChange(value)}
                error={!!errors.useCase}
                placeholder="Select any one"
                searchConfig={{
                  placeholder: 'Search',
                }}
              />
            )}
          />
          {typeof errors.useCase?.message === 'string' && (
            <FormHelperText error>{errors.useCase.message}</FormHelperText>
          )}
        </div>
        <div className="form-group" style={{ marginBottom: '0px' }}>
          <FormGroup>
            <Controller
              name="ackRequired"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      icon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                          alt="unchecked"
                          style={{ width: 18, height: 18 }}
                        />
                      }
                      checkedIcon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                          alt="checked"
                          style={{ width: 18, height: 18 }}
                        />
                      }
                      checked={field.value || false}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  }
                  label="Acknowledgement Required?"
                  style={{ color: '#222222' }}
                />
              )}
            />
          </FormGroup>
        </div>
      </div>
    </div>
  );
};

export default ContractDocumentForm;
