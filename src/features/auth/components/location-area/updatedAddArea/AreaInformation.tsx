import { FormHelperText, Grid } from '@mui/material';
import React from 'react';
import { Controller } from 'react-hook-form';
import { toast } from 'react-toastify';

import DeleteTagIcons from '@/assets/DeleteTagIcons.svg';
import AreaNameWithColorPicker from '@/components/ui/area-name-color-picker/AreaNameWithColorPicker';
import ColorPickerTextField from '@/components/ui/color-picker/colorpickertextfield';
import MultiSelectSearch from '@/components/ui/StateSelectWithSearch/MultiSelectSearch';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';

import InformationTooltipIcon, {
  InformationTooltipWithoutAsterisk,
} from '../updatedAddLocation/InformationTooltipIcon';

import { AreaInformationProps } from './type';

const AreaInformation = React.memo(
  ({
    control,
    errors,
    setAreaColor,
    areaColor,
    allStaffOptions,
    allLocationsGroupOptions,
    allvalue,
    setAllvalue,
    tagsError,
    setTagsError,
    color,
    setColor,
    handleRemove,
    onStaffChange,
  }: AreaInformationProps) => {
    const staffDropdownOptions = React.useMemo(
      () =>
        allStaffOptions.map((item) => ({
          label: item.label,
          value: item.value.toString(),
        })),
      [allStaffOptions],
    );

    return (
      <>
        <h5 className="inner-form-title" style={{ color: '#222222' }}>
          Area information
        </h5>
        <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
            <div className="form-group">
              <InformationTooltipIcon title="Area Name" labelName="Area Name" />
              <Controller
                name="areaName"
                control={control}
                render={({ field }) => (
                  <AreaNameWithColorPicker
                    value={field.value || ''}
                    onChange={field.onChange}
                    color={areaColor}
                    onColorChange={setAreaColor}
                    error={!!errors.areaName}
                    helperText={errors.areaName?.message}
                    placeholder="Enter Area name"
                    onKeyDown={(e) => {
                      if (['<', '>'].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                  />
                )}
              />
            </div>
          </Grid>
          <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
            <div className="form-group">
              <label className="form-label" style={{ color: '#222222' }}>
                Area Group
                <InformationTooltipIcon title="Select Location" />
              </label>
              <Controller
                name="areaGroup"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    name={field.name}
                    options={(allLocationsGroupOptions || []).map((opt) => ({
                      ...opt,
                      value: String(opt.value),
                    }))}
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(e.target.value)}
                    error={!!errors.areaGroup}
                    placeholder="Select Area Group"
                    searchConfig={{ placeholder: 'Search area group' }}
                  />
                )}
              />
              {errors.areaGroup && (
                <FormHelperText
                  error
                  sx={{ marginTop: '4px', marginLeft: '14px' }}
                >
                  {errors.areaGroup.message}
                </FormHelperText>
              )}
            </div>
          </Grid>
        </Grid>
        <div className="form-group">
          <InformationTooltipWithoutAsterisk
            title="Add Tag"
            labelName="Add Tag"
          />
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
              const resolvedNewValues =
                typeof newValuesOrUpdater === 'function'
                  ? newValuesOrUpdater(allvalue)
                  : newValuesOrUpdater;

              if (
                resolvedNewValues.length === 0 ||
                resolvedNewValues.length <= allvalue.length
              ) {
                return;
              }

              const newTag = resolvedNewValues[resolvedNewValues.length - 1];

              if (!newTag?.tag?.trim()) {
                return;
              }

              const isDuplicate = allvalue.some(
                (item) =>
                  item.tag?.toLowerCase().trim() ===
                  newTag.tag?.toLowerCase().trim(),
              );

              if (isDuplicate) {
                toast.error(
                  `"${newTag.tag}" tag already exists. Please choose a different tag.`,
                );
                return;
              }

              setTagsError('');
              setAllvalue([...allvalue, newTag]);
            }}
            placeholder="Add Tag and Create New Tag"
            helperText={false}
            errorMessage={tagsError}
          />
          <Grid container spacing={1}>
            {allvalue?.map((value: any, index: any) => (
              <Grid item key={value.tag}>
                <div
                  style={{
                    backgroundColor: value.color,
                  }}
                  className="mx-1 mt-2 flex items-center  gap-2 rounded-3xl
                                    p-1 pl-4 "
                >
                  {value.tag}{' '}
                  <button
                    className="rounded-full bg-white p-1 py-1.5"
                    onClick={(event: any) => handleRemove(event, index)}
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
        </div>
        <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
            <div className="form-group">
              <label className="form-label" style={{ color: '#222222' }}>
                Assign Staff <InformationTooltipIcon title="Assign Staff" />
              </label>
              <Controller
                name="tblStaffId"
                control={control}
                render={({ field }) => (
                  <MultiSelectSearch
                    name="tblStaffId"
                    options={staffDropdownOptions}
                    value={
                      Array.isArray(field.value)
                        ? field.value.map(String)
                        : field.value || []
                    }
                    onChange={(selectedArr: string[]) => {
                      const uniqueArr = Array.isArray(selectedArr)
                        ? Array.from(new Set(selectedArr.filter(Boolean)))
                        : [];
                      field.onChange(uniqueArr);
                    }}
                    searchConfig={{
                      placeholder: 'Search Staff',
                      maxHeight: 250,
                      fontColor: '#222',
                      fontWeight: 500,
                      selectBoxHeight: '20px',
                      maxLength: 40,
                    }}
                    error={!!errors.tblStaffId}
                  />
                )}
              />
            </div>
          </Grid>
          <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
            <div className="form-group">
              <label className="form-label" style={{ color: '#222222' }}>
                Managers <InformationTooltipIcon title="Managers" />
              </label>
              <Controller
                name="manager"
                control={control}
                render={({ field }) => (
                  <MultiSelectSearch
                    name="manager"
                    options={staffDropdownOptions}
                    value={
                      Array.isArray(field.value)
                        ? field.value.map(String)
                        : field.value || []
                    }
                    onChange={(selectedArr: string[]) => {
                      const uniqueArr = Array.isArray(selectedArr)
                        ? Array.from(new Set(selectedArr.filter(Boolean)))
                        : [];
                      field.onChange(uniqueArr);
                    }}
                    searchConfig={{
                      placeholder: 'Search Manager',
                      maxHeight: 250,
                      fontColor: '#222',
                      fontWeight: 500,
                      selectBoxHeight: '20px',
                      maxLength: 40,
                    }}
                    error={!!errors.manager}
                  />
                )}
              />
            </div>
          </Grid>
        </Grid>
      </>
    );
  },
);

export default AreaInformation;
