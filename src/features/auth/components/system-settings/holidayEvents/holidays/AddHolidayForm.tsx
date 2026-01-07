import React, { useEffect, useMemo, useState } from 'react';
import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Radio,
  RadioGroup,
  Grid2 as Grid,
  Button,
  CircularProgress,
  FormGroup,
  Checkbox,
  Typography,
} from '@mui/material';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { HolidayPanelProps } from './type';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import classes from '../../../tenant-components/TenantRegistrationMain.module.css';
import MultiSelectDropdownChip from '@/components/ui/MultiSelectDropdown/MultiSelectDropdownChip';
import InformationTooltipIcon from '@/features/auth/components/location-area/updatedAddLocation/InformationTooltipIcon';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { holidayTemplateColumns } from './HolidayTemplateColumns';
import deleteIcon from '@/assets/deleteIcon.svg';
import { ExtraHolidayTemplateColumns } from './ExtraHolidayTemplateColumns';
import ControllerTextField from '@/features/auth/components/location-area/updatedAddLocation/ControllerTextField';
import { DesktopDatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { getData } from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';
import { getAdminHolidayList } from '../../../admin-components/holiday/api/holiday_api';
import { Holidays } from '../../../admin-components/holiday/type';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { AddHolidayFormType, addHolidaySchema } from './validationSchema';
import SwitchConcent from '@/components/ui/switch/switch';
import { addUpdateHoliday, getHolidayDetails } from './api/holiday_api';
import { toast } from 'react-toastify';

const AddHolidayForm = ({
  holidayId = null,
  tenantLocationId = '',
  open,
  onClose,
}: HolidayPanelProps) => {
  const user = getUserAI();
  const title = holidayId ? 'Edit' : 'Add';
  const [isLoading, setIsLoading] = useState(false);
  const [isFormLoading, setIsFormLoading] = useState(false);
  const [locationAnchorEl, setLocationAnchorEl] = useState<HTMLElement | null>(
    null,
  );
  const [rawLocationList, setRawLocationList] = useState<any[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<
    { label: string; value: any; tblHolidayLocationId?: string }[]
  >([]);
  const [rawAdminHolidayList, setRawAdminHolidayList] = useState<
    Holidays[] | []
  >([]);
  const [selectedRows, setSelectedRows] = useState<any>([]);

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    setError,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm<AddHolidayFormType>({
    resolver: zodResolver(addHolidaySchema),
    defaultValues: {
      locations: [],
      copyFromCalendar: true,
      region: '',
      selectedHolidayIds: [],
      extraHolidays: [],
      extraHoliday: {
        holidayName: '',
        date: '',
      },
      overlapHoliday: false,
      publicHolidayRates: false,
      operationalStatus: false,
      operationalAsUsual: true,
    },
    mode: 'all',
  });

  const copyFromCalendar = useWatch({
    control,
    name: 'copyFromCalendar',
  });

  const selectedRegion = useWatch({
    control,
    name: 'region',
  });

  const selectedOperationalStatus = useWatch({
    control,
    name: 'operationalStatus',
  });

  const extraHolidays =
    useWatch({
      control,
      name: 'extraHolidays',
    }) ?? [];

  const locationList = useMemo(
    () =>
      rawLocationList.map((item) => ({
        label: item?.locationName,
        value: item?.tenantLocationId,
      })),
    [rawLocationList],
  );

  const adminHolidayList = useMemo(
    () =>
      rawAdminHolidayList.map((item) => ({
        label: item?.templateName ?? '',
        value: item?.tblHolidayId,
      })),
    [rawAdminHolidayList],
  );

  useEffect(() => {
    (async () => {
      try {
        setIsLoading(true);

        const resultLocationList = await getData<any>(
          'tenant',
          `/api/Tenant/get-location?TenantID=${user?.tenantId ?? ''}`,
        );
        setRawLocationList(resultLocationList);

        if (holidayId) {
          const result: any = await getHolidayDetails(holidayId);

          const locationIds = result.tenantHolidayLocationDetails.map(
            (item: any) => item.tblTenantLocationId,
          );

          const selectedLocs = (result.tenantHolidayLocationDetails ?? []).map(
            (item: any) => ({
              label: item.locationNamme,
              value: item.tblTenantLocationId,
              tblHolidayLocationId: item.tblHolidayLocationId,
            }),
          );

          setSelectedLocations(selectedLocs);

          reset({
            locations: locationIds,
            copyFromCalendar: false,
            region: '',
            selectedHolidayIds: [],
            extraHolidays: [
              {
                id: result?.tblTenantHolidayId || '',
                holidayName: result?.tenantHolidayName || '',
                date: result?.date || '',
              },
            ],
            extraHoliday: {
              holidayName: result?.tenantHolidayName || '',
              date: result?.date || '',
            },
            overlapHoliday: result?.overlapHoliday || false,
            publicHolidayRates: result?.publicHolidayRates || false,
            operationalStatus: result?.operationalStatus || false,
            operationalAsUsual: result?.operationalAsUsual || false,
          });
        } else {
          const { data } = await getAdminHolidayList({
            search: '',
            sortBy: 'tblHolidayId',
            order: 'desc',
            page: 1,
            pageSize: 1000,
            status: null,
          });
          setRawAdminHolidayList(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [holidayId]);

  useEffect(() => {
    if (!tenantLocationId || holidayId) return;
    if (!rawLocationList.length) return;

    const matchedLocation = rawLocationList.find(
      (loc) => loc.tenantLocationId === tenantLocationId,
    );

    if (!matchedLocation) return;

    const selected = [
      {
        label: matchedLocation.locationName,
        value: matchedLocation.tenantLocationId,
      },
    ];

    setSelectedLocations(selected);
    setValue('locations', [matchedLocation.tenantLocationId], {
      shouldValidate: true,
    });
    setValue('copyFromCalendar', false, {
      shouldValidate: true,
    });
  }, [tenantLocationId, holidayId, rawLocationList, setValue]);

  const selectedRegionHolidays = useMemo(() => {
    if (!selectedRegion) return [];

    const selectedTemplate = rawAdminHolidayList.find(
      (item) => item.tblHolidayId === selectedRegion,
    );

    return selectedTemplate?.holidayDateLists ?? [];
  }, [selectedRegion, rawAdminHolidayList]);

  useEffect(() => {
    if (!selectedRegion) {
      setSelectedRows([]);
      setValue('selectedHolidayIds', []);
      return;
    }

    const ids = selectedRegionHolidays.map((row: any) => row.tblHolidayDateId);

    setSelectedRows(ids);
    setValue('selectedHolidayIds', ids, { shouldValidate: true });
  }, [selectedRegionHolidays]);

  const derivedDateRange = useMemo(() => {
    // Copy from calendar → use template year
    if (copyFromCalendar && selectedRegionHolidays.length > 0) {
      const year = dayjs(selectedRegionHolidays[0].date).year();
      return {
        min: dayjs(`${year}-01-01`),
        max: dayjs(`${year}-12-31`),
      };
    }

    // Manual mode + at least one extra holiday → lock to its year
    if (!copyFromCalendar && extraHolidays.length > 0) {
      const year = dayjs(extraHolidays[0].date).year();
      return {
        min: dayjs(`${year}-01-01`),
        max: dayjs(`${year}-12-31`),
      };
    }

    // Manual mode + no extra holiday → fully open
    return {
      min: undefined,
      max: undefined,
    };
  }, [copyFromCalendar, selectedRegionHolidays, extraHolidays]);

  const handleLocationChange = (
    newValue: React.SetStateAction<{ label: string; value: any }[]>,
  ) => {
    const resolvedValue =
      typeof newValue === 'function' ? newValue(selectedLocations) : newValue;
    setSelectedLocations(resolvedValue);
    setValue(
      'locations',
      resolvedValue.map((item) => item.value),
      { shouldValidate: true },
    );
  };

  const handleSelectRow = (id: string) => {
    setSelectedRows((prevSelected: any) =>
      prevSelected.includes(id)
        ? prevSelected.filter((rowId: any) => rowId !== id)
        : [...prevSelected, id],
    );
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedRows(
        selectedRegionHolidays.map((row: any) => row.tblHolidayDateId),
      );
    } else {
      setSelectedRows([]);
    }
  };

  useEffect(() => {
    setValue('selectedHolidayIds', selectedRows, {
      shouldValidate: true,
    });
  }, [selectedRows, setValue]);

  const validateRequiredFields = (
    holidayName?: string,
    date?: string,
  ): boolean => {
    let valid = true;

    if (!holidayName) {
      setError('extraHoliday.holidayName', {
        type: 'manual',
        message: 'Holiday name is required',
      });
      valid = false;
    }

    if (!date) {
      setError('extraHoliday.date', {
        type: 'manual',
        message: 'Date is required',
      });
      valid = false;
    }

    return valid;
  };

  const validateYear = (date: string, sourceHolidays: any[]): boolean => {
    if (!sourceHolidays.length) return true;

    const templateYear = dayjs(sourceHolidays[0].date).year();
    const selectedYear = dayjs(date).year();

    if (selectedYear !== templateYear) {
      setError('extraHoliday.date', {
        type: 'manual',
        message: `Holiday date must be in year ${templateYear}`,
      });
      return false;
    }

    return true;
  };

  const hasDuplicate = (list: any[], holidayName: string, date: string) => {
    const nameExists = list.some(
      (h) => h.holidayName?.toLowerCase() === holidayName.toLowerCase(),
    );

    const dateExists = list.some(
      (h) =>
        dayjs(h.date).format('YYYY-MM-DD') === dayjs(date).format('YYYY-MM-DD'),
    );

    if (nameExists) {
      setError('extraHoliday.holidayName', {
        type: 'manual',
        message: 'Holiday Name already exists',
      });
    }

    if (dateExists) {
      setError('extraHoliday.date', {
        type: 'manual',
        message: 'Date already exists',
      });
    }

    return nameExists || dateExists;
  };

  const handleAddExtraHoliday = async () => {
    const { extraHoliday } = getValues();
    if (!extraHoliday) return;

    const { holidayName, date } = extraHoliday;
    const existingExtra = extraHolidays ?? [];

    if (!validateRequiredFields(holidayName, date)) return;

    const baseHolidays =
      copyFromCalendar && selectedRegionHolidays.length
        ? [...selectedRegionHolidays, ...existingExtra]
        : existingExtra;

    if (!validateYear(date!, baseHolidays)) return;

    if (hasDuplicate(baseHolidays, holidayName!, date!)) return;

    clearErrors([
      'extraHoliday.holidayName',
      'extraHoliday.date',
      'extraHolidays',
    ]);

    setValue(
      'extraHolidays',
      [
        ...(getValues('extraHolidays') ?? []),
        {
          id: crypto.randomUUID(),
          holidayName,
          date,
        },
      ],
      { shouldDirty: true },
    );

    setValue(
      'extraHoliday',
      { holidayName: '', date: '' },
      {
        shouldDirty: false,
        shouldTouch: false,
        shouldValidate: false,
      },
    );
  };

  const onSubmit = async (data: AddHolidayFormType) => {
    const selectedIds = data.selectedHolidayIds ?? [];
    const extraHolidays = data.extraHolidays ?? [];
    const holidayLocationIdMap = new Map(
      selectedLocations
        .filter((l: any) => l.tblHolidayLocationId)
        .map((l: any) => [l.value, l.tblHolidayLocationId]),
    );
    let locations = data.locations.map((loc) => ({
      ...(holidayId && { tblTenantHolidayId: holidayId }),
      ...(holidayId &&
        holidayLocationIdMap.has(loc) && {
          tblHolidayLocationId: holidayLocationIdMap.get(loc),
        }),
      tblTenantLocationId: loc,
      tblTenantId: user?.tenantId,
      createdBy: user?.id,
    }));

    let defaultPayload = {
      ...(holidayId && { tblTenantHolidayId: holidayId }),
      tblTenantId: user?.tenantId,
      createdBy: user?.id,
      overlapHoliday: data.overlapHoliday,
      operationalStatus: data.operationalStatus,
      operationalAsUsual: data.operationalAsUsual,
      publicHolidayRates: data.publicHolidayRates,
      addUpdateTenantHolidayLocations: locations,
    };

    const tenantHolidayPayloads = extraHolidays.map((holiday) => ({
      ...defaultPayload,
      tenantHolidayName: holiday.holidayName,
      date: holiday.date,
      isAdminHoliday: false,
    }));

    let adminHolidayPayloads: any = [];
    let holidayPayloads: any = [];

    if (copyFromCalendar) {
      adminHolidayPayloads = selectedRegionHolidays
        .filter((holiday) => selectedIds.includes(holiday.tblHolidayDateId))
        .map((holiday) => ({
          ...defaultPayload,
          tblHolidayDateId: holiday.tblHolidayDateId,
          tblHolidayId: data.region,
          tenantHolidayName: holiday.holidayName,
          date: holiday.date,
          isAdminHoliday: true,
        }));

      holidayPayloads = [...adminHolidayPayloads, ...tenantHolidayPayloads];
    } else {
      holidayPayloads = [...tenantHolidayPayloads];
    }

    if (holidayId) {
      holidayPayloads = holidayPayloads.map((payload: any) => ({
        ...payload,
        date: getValues('extraHoliday')?.date || payload.date,
        tenantHolidayName:
          getValues('extraHoliday')?.holidayName || payload.tenantHolidayName,
      }));
    }

    try {
      setIsFormLoading(true);

      await addUpdateHoliday(holidayPayloads);

      toast.success(
        `Holiday ${holidayId ? 'updated' : 'created'} Successfully`,
      );
      onClose(true);
    } catch (error) {
      toast.error('Something went wrong.');
      console.error(error);
    } finally {
      setIsFormLoading(false);
    }
  };

  const handleExtraHolidayDelete = (row: any) => {
    const existing = getValues('extraHolidays') || [];
    const updated = existing.filter((h) => h.id !== row.id);
    setValue('extraHolidays', updated, { shouldDirty: true });
  };

  const renderActions = () => [
    {
      label: 'Cancel',
      onClick: () => {
        onClose();
      },
      variant: 'dark' as const,
      type: 'button' as const,
      disabled: isLoading || isFormLoading,
    },
    {
      label: `${title} Holiday`,
      onClick: handleSubmit(onSubmit),
      variant: 'primary' as const,
      type: 'submit' as const,
      disabled: isLoading || isFormLoading,
    },
  ];

  const extraActions = [
    {
      key: 'delete',
      text: '',
      action: (row: any) => {
        handleExtraHolidayDelete(row);
      },
      icon: deleteIcon,
      varient: 'outline-danger',
      mode: 'delete',
    },
  ];

  return (
    <PrimaryOffCanvas
      title={`${title} Holiday`}
      width="717px"
      side="right"
      open={open}
      onClose={() => onClose()}
      actions={renderActions()}
    >
      {isLoading ? (
        <CircularProgress className={classes.circularProgress} />
      ) : (
        <div className="form-container">
          <div className="inner-form-section">
            {!tenantLocationId && (
              <div className="form-group">
                <label htmlFor="locations" className="form-label">
                  Choose Locations which the holiday applies to {''}
                  <span style={{ color: 'red' }}> *</span>
                </label>
                <Controller
                  name="locations"
                  control={control}
                  render={({ field }) => {
                    return (
                      <MultiSelectDropdownChip
                        anchorEl={locationAnchorEl}
                        setAnchorEl={setLocationAnchorEl}
                        selectedQualification={selectedLocations}
                        setSelectedQualification={handleLocationChange}
                        options={locationList}
                        title="Select Location"
                        searchTitle="Search Location"
                        inputPlaceholder="Select Location"
                        error={!!errors.locations}
                      />
                    );
                  }}
                />
                {errors.locations && (
                  <FormHelperText error>
                    {errors.locations.message as string}
                  </FormHelperText>
                )}
              </div>
            )}
            {!holidayId && !tenantLocationId && (
              <div className="form-group">
                <FormControl>
                  <FormLabel className="form-label">
                    Would you like to copy the holidays from public holiday
                    calendar?
                  </FormLabel>

                  <Controller
                    name="copyFromCalendar"
                    control={control}
                    defaultValue={true}
                    render={({ field }) => (
                      <RadioGroup
                        row
                        value={field.value ? 'yes' : 'no'}
                        onChange={(_, value) => field.onChange(value === 'yes')}
                        sx={{
                          alignItems: 'center',
                          gap: 3,
                        }}
                      >
                        <FormControlLabel
                          value="yes"
                          control={<Radio />}
                          label="Yes"
                          sx={{
                            margin: 0,
                            alignItems: 'center',
                          }}
                        />

                        <FormControlLabel
                          value="no"
                          control={<Radio />}
                          label="No"
                          sx={{
                            margin: '0 !important',
                          }}
                        />
                      </RadioGroup>
                    )}
                  />
                </FormControl>
              </div>
            )}

            {copyFromCalendar && (
              <div className="mb-5">
                <div className="form-group">
                  <InformationTooltipIcon
                    title="Public holiday region"
                    labelName="Public holiday region"
                  />

                  <Controller
                    name="region"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        {...field}
                        value={field.value || ''}
                        options={adminHolidayList}
                        placeholder="Select Public holiday region"
                        error={!!errors.region}
                        searchConfig={{
                          placeholder: 'Search Public holiday region',
                        }}
                      />
                    )}
                  />

                  {errors.region && (
                    <FormHelperText error>
                      {errors.region.message}
                    </FormHelperText>
                  )}
                </div>
                {selectedRegion && (
                  <>
                    <div className="form-group !mb-0">
                      <label htmlFor="locations" className="form-label">
                        List of Holidays {''}{' '}
                        <span style={{ color: 'red' }}> *</span>
                      </label>
                    </div>

                    <CommonTable
                      columns={holidayTemplateColumns}
                      data={selectedRegionHolidays}
                      idKey="tblHolidayDateId"
                      page={1}
                      rowsPerPage={1000}
                      totalRows={selectedRegionHolidays.length}
                      selectedRows={selectedRows}
                      onSelectRow={handleSelectRow}
                      onSelectAll={handleSelectAll}
                      hidePagination={true}
                      isStickyHeader={true}
                      stickyMaxHeight={220}
                    />
                    {errors.selectedHolidayIds && (
                      <FormHelperText error>
                        {errors.selectedHolidayIds.message}
                      </FormHelperText>
                    )}
                  </>
                )}
              </div>
            )}

            {!holidayId && (
              <>
                <div className="form-group !mb-0">
                  <label htmlFor="locations" className="form-label !mb-0">
                    Add Extra Holiday {''}
                  </label>
                  {errors.extraHolidays && (
                    <FormHelperText
                      error
                      sx={{
                        margin: '0 0 5px 0 !important',
                      }}
                    >
                      {errors.extraHolidays.message}
                    </FormHelperText>
                  )}
                </div>
                {extraHolidays.length > 0 && (
                  <div className="form-group">
                    <CommonTable
                      columns={ExtraHolidayTemplateColumns}
                      data={extraHolidays}
                      idKey="holidayName"
                      page={1}
                      rowsPerPage={1000}
                      totalRows={extraHolidays.length}
                      extraActions={extraActions}
                      hidePagination={true}
                      isStickyHeader={true}
                      stickyMaxHeight={220}
                    />
                  </div>
                )}
              </>
            )}

            <div className="inner-form-section">
              <Grid
                container
                rowSpacing={1}
                columnSpacing={{ xs: 1, sm: 2, md: 3 }}
              >
                <Grid size={{ xs: 12, sm: 6 }}>
                  <div className="form-group">
                    <label htmlFor="locations" className="form-label">
                      Holiday Name
                    </label>

                    <ControllerTextField
                      name="extraHoliday.holidayName"
                      id="template-Name"
                      type="text"
                      color="info"
                      size="small"
                      control={control}
                      errors={errors}
                      placeholder="Enter Holiday Name"
                      maxLength={100}
                    />
                  </div>
                </Grid>

                <Grid size={{ xs: 9, sm: holidayId ? 6 : 4 }}>
                  <div className="form-group">
                    <label htmlFor="locations" className="form-label">
                      Date
                    </label>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <Controller
                        name="extraHoliday.date"
                        control={control}
                        render={({ field }) => (
                          <DesktopDatePicker
                            {...field}
                            value={field.value ? dayjs(field.value) : null}
                            minDate={derivedDateRange.min}
                            maxDate={derivedDateRange.max}
                            disabled={copyFromCalendar && !selectedRegion}
                            onChange={(value) =>
                              field.onChange(
                                value ? value.endOf('day').toISOString() : '',
                              )
                            }
                            format="DD-MM-YYYY"
                            slotProps={{
                              textField: {
                                placeholder: 'Select Date',
                                size: 'small',
                                error: !!errors.extraHoliday?.date,
                                helperText: errors.extraHoliday?.date?.message,
                              },
                            }}
                          />
                        )}
                      />
                    </LocalizationProvider>
                  </div>
                </Grid>

                {!holidayId && (
                  <Grid
                    size={{ xs: 3, sm: 2 }}
                    display="flex"
                    alignItems="flex-start"
                    sx={{ paddingTop: '24px' }}
                  >
                    <div className="mr-4">
                      <Button
                        className="btn btn-primary btn-medium"
                        onClick={handleAddExtraHoliday}
                        aria-label={`Add extra holiday`}
                      >
                        Add
                      </Button>
                    </div>
                  </Grid>
                )}
              </Grid>
            </div>

            <div className="form-group !mb-2">
              <FormGroup>
                <Controller
                  name="overlapHoliday"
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
                      label="Override overlapping holiday?"
                      style={{ color: '#222222' }}
                    />
                  )}
                />
              </FormGroup>
            </div>

            <div className="form-group !mb-2">
              <Typography
                sx={{
                  fontFamily: 'DM Sans',
                  fontSize: '16px',
                  color: '#222222',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '10px',
                }}
              >
                Operational Status
                <Controller
                  name="operationalStatus"
                  control={control}
                  defaultValue={false}
                  render={({ field }) => (
                    <SwitchConcent
                      className="input-switch"
                      checked={field.value || false}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  )}
                />
              </Typography>
              {selectedOperationalStatus && (
                <FormControl>
                  <Controller
                    name="operationalAsUsual"
                    control={control}
                    render={({ field }) => (
                      <RadioGroup
                        row
                        value={field.value ? 'yes' : 'no'}
                        onChange={(_, value) => field.onChange(value === 'yes')}
                        sx={{
                          alignItems: 'center',
                          gap: 3,
                        }}
                      >
                        <FormControlLabel
                          value="yes"
                          control={<Radio />}
                          label="Operational (Business As Usual)"
                          sx={{
                            margin: 0,
                            alignItems: 'center',
                          }}
                        />

                        <FormControlLabel
                          value="no"
                          control={<Radio />}
                          label="Operational with Scheduled Staff Only"
                          sx={{
                            margin: '0 !important',
                          }}
                        />
                      </RadioGroup>
                    )}
                  />
                </FormControl>
              )}
            </div>

            <div className="form-group" style={{ marginBottom: '0px' }}>
              <FormGroup>
                <Controller
                  name="publicHolidayRates"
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
                      label="Apply public holiday rates for those rostered on."
                      style={{ color: '#222222' }}
                    />
                  )}
                />
              </FormGroup>
            </div>
          </div>
        </div>
      )}
    </PrimaryOffCanvas>
  );
};

export default AddHolidayForm;
