import { zodResolver } from '@hookform/resolvers/zod';
import {
  FormControlLabel,
  FormHelperText,
  Radio,
  RadioGroup,
  TextField,
  Grid2 as Grid,
  CircularProgress,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { DesktopDatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import MultiSelectDropdownChip from '@/components/ui/MultiSelectDropdown/MultiSelectDropdownChip';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import ControllerTextField from '@/features/auth/components/location-area/updatedAddLocation/ControllerTextField';
import { useLocationDataFetcher } from '@/hooks/useLocationDataFetcher';
import { getUserAI } from '@/lib/auth';
import { getData } from '@/services/apiservices';

import classes from '../../../../components/tenant-components/TenantRegistrationMain.module.css';
import InformationTooltipIcon from '../../../location-area/updatedAddLocation/InformationTooltipIcon';
import { AddEventProps, EventDetails } from '../type';

import { addUpdateEvent, getEventDetails } from './api/eventList_api';
import { EventFormValues, eventFormSchema } from './validationSchema';

const LEAVE_TYPE_LOOKUP_ID = '28827F6B-3E6A-488B-89E1-D43B1DFD3128';

type SelectOption = {
  label: string;
  value: string | number;
};

type ChipOption = {
  label: string;
  value: string | number | null;
};

const allowOnlyDigits = (e: React.ChangeEvent<HTMLInputElement>) => {
  e.target.value = e.target.value.replaceAll(/\D/g, '');
};

const StyledRadio = styled((props) => <Radio {...props} />)(() => ({
  padding: 4,
  color: '#fff',
  '&:hover': {
    backgroundColor: 'transparent',
  },
  '& .MuiSvgIcon-root': {
    width: 20,
    height: 20,
    borderRadius: '50%',
    boxShadow: '0 0 0 1px #01ADEF inset',
  },
  [`&.Mui-checked`]: {
    color: '#01ADEF',
  },
  '&.Mui-checked .MuiSvgIcon-root': {
    backgroundColor: '#fff',
  },
}));

const AddEventForm = ({
  openDrawer,
  setOpenDrawer,
  eventId = '',
  loadEventList,
  tenantLocationId,
}: AddEventProps) => {
  const user = getUserAI();
  const { fetchAndUpdateLocationData, allLocation, allArea } =
    useLocationDataFetcher();

  const [editData, setEditData] = useState<any>([]);
  const [loading, setLoading] = useState<boolean>(!!eventId);
  const [locationAnchorEl, setLocationAnchorEl] = useState<HTMLElement | null>(
    null,
  );
  const [areaAnchorEl, setAreaAnchorEl] = useState<HTMLElement | null>(null);
  const [leaveTypeOptions, setLeaveTypeOptions] = useState<SelectOption[]>([
    { label: 'All Leave Type', value: 'All Leave Type' },
  ]);

  const isHydratingRef = useRef(false);

  const defaultValues = useMemo(
    () => ({
      eventId: null,
      tenantId: user?.tenantId ?? '',
      eventName: '',
      locations: [] as string[],
      areas: [] as string[],
      startDate: '',
      endDate: '',
      leaveAction: 'prevent' as const,
      leaveType: 'All Leave Type',
      maxLeaveRequests: null,
      unavailabilityAction: 'prevent' as const,
      maxUnavailabilityRequests: null,
    }),
    [user?.tenantId],
  );

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues,
    mode: 'onBlur',
  });

  // watches
  const selectedLocationIds = watch('locations') || [];
  const selectedAreaIds = watch('areas') || [];
  const leaveAction = watch('leaveAction');
  const unavailabilityAction = watch('unavailabilityAction');
  const startDateValue = watch('startDate');
  const maxLeaveRequestsValue = watch('maxLeaveRequests');
  const maxUnavailabilityRequestsValue = watch('maxUnavailabilityRequests');

  const handleCloseDrawer = useCallback(() => {
    setOpenDrawer((prev) => ({ ...prev, addDrawer: false }));
    reset({ ...defaultValues });
    setLocationAnchorEl(null);
    setAreaAnchorEl(null);
  }, [defaultValues, reset, setOpenDrawer]);

  const loadLeaveTypes = useCallback(async () => {
    try {
      const response: any[] = await getData(
        'staff',
        `/get-look-up?LookUpTypeId=${LEAVE_TYPE_LOOKUP_ID}`,
      );
      if (response?.length) {
        const formatted = response.map((item) => ({
          label: item?.name,
          value: item?.tblLookUpId,
        }));
        setLeaveTypeOptions([
          { label: 'All Leave Type', value: 'All Leave Type' },
          ...formatted,
        ]);
      }
    } catch (error) {
      console.error('Failed to load leave types', error);
    }
  }, []);

  const editEventDataPayLoad = useCallback(async () => {
    if (!eventId) return;
    try {
      isHydratingRef.current = true;
      setLoading(true);
      const data: EventDetails = await getEventDetails({ eventId });
      if (!data) {
        isHydratingRef.current = false;
        toast.error('Failed to load event details!');
        return;
      }
      setEditData(data);
      const locationIds = Array.from(
        new Map<string, SelectOption>(
          (data?.eventAreaResponse ?? []).map(
            (item: any): [string, SelectOption] => [
              item.tblTenantLocationId,
              {
                label: item.locationName,
                value: item.tblTenantLocationId,
              },
            ],
          ),
        ).values(),
      ).map((item) => String(item.value));

      const areaIds = Array.isArray(data?.eventAreaResponse)
        ? data.eventAreaResponse.map((item: any) => item.tblTenantAreaId)
        : [];

      if (data?.preventStaffAppliesToId) {
        setValue('leaveType', data.preventStaffAppliesToId, {
          shouldValidate: true,
        });
      }
      setValue('eventId', data?.tblEventId ?? null, {
        shouldValidate: true,
      });
      setValue('tenantId', data?.tblTenantId ?? user?.tenantId ?? '', {
        shouldValidate: true,
      });
      setValue('eventName', data?.tblEventName ?? '', {
        shouldValidate: true,
      });
      setValue('startDate', data?.startDate ?? '', {
        shouldValidate: true,
      });
      setValue('endDate', data?.endDate ?? '', { shouldValidate: true });

      let leaveActionValue: 'prevent' | 'discourage' = 'prevent';

      if (data?.discourageStaffForLeave) {
        leaveActionValue = 'discourage';
      }

      setValue('leaveAction', leaveActionValue);

      setValue(
        'maxLeaveRequests',
        data?.preventStaffForLeave
          ? (data?.maximumNumberOfLeave ?? null)
          : null,
        { shouldValidate: true },
      );

      let unavailabilityActionValue: 'prevent' | 'discourage';

      if (data?.preventStaffForUnavilability) {
        unavailabilityActionValue = 'prevent';
      } else if (data?.discourageStaffForUnavailability) {
        unavailabilityActionValue = 'discourage';
      } else {
        unavailabilityActionValue = 'prevent';
      }

      setValue('unavailabilityAction', unavailabilityActionValue);

      setValue(
        'maxUnavailabilityRequests',
        data?.preventStaffForUnavilability
          ? (data?.maximumNumberOfUnavailability ?? null)
          : null,
        { shouldValidate: true },
      );

      setValue('locations', locationIds, { shouldValidate: true });
      setValue('areas', areaIds, { shouldValidate: true });
    } catch (err) {
      console.error('editEventDataPayLoad failed', err);
    } finally {
      setTimeout(() => {
        isHydratingRef.current = false;
      }, 0);
      setLoading(false);
    }
  }, [eventId, setValue, user?.tenantId]);

  useEffect(() => {
    if (!openDrawer) return;
    (async () => {
      try {
        setLoading(true);
        await fetchAndUpdateLocationData();
        await loadLeaveTypes();
        if (eventId) {
          await editEventDataPayLoad();
        }
        if (!eventId && tenantLocationId) {
          setValue('locations', [tenantLocationId], {
            shouldValidate: true,
          });
        }
      } catch (err) {
        console.error('Error during openDrawer initialisation', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [openDrawer, eventId]);

  const locationOptions = useMemo<ChipOption[]>(() => {
    return (allLocation || [])
      .filter((loc) => !loc.isArchived)
      .map((loc) => ({
        label: loc.locationName,
        value: String(loc.tenantLocationId),
      }));
  }, [allLocation]);

  const locationNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    locationOptions.forEach((opt) => {
      map[String(opt.value)] = opt.label;
    });
    return map;
  }, [locationOptions]);

  const areaOptions = useMemo<ChipOption[]>(() => {
    if (!selectedLocationIds?.length) return [];
    return (allArea || [])
      .filter((area) => selectedLocationIds.includes(area.tenantLocationId))
      .map((area) => ({
        label: area.areaName,
        value: area.tenantAreaId,
      }));
  }, [allArea, selectedLocationIds, locationNameMap]);

  useEffect(() => {
    if (isHydratingRef.current) return;

    const selectedAreas: string[] = selectedAreaIds || [];

    if (!selectedLocationIds?.length) {
      if (selectedAreas.length) {
        setValue('areas', [], { shouldValidate: true });
      }
      return;
    }

    const validAreaSet = new Set(areaOptions.map((o) => o.value));
    const filteredAreas = selectedAreas.filter((a) => validAreaSet.has(a));

    if (filteredAreas.length !== selectedAreas.length) {
      setValue('areas', filteredAreas, { shouldValidate: true });
    }
  }, [selectedLocationIds, areaOptions]);

  const handleNumericChange = (
    value: string,
    onChange: (val: number | null) => void,
  ) => {
    if (!value.trim()) {
      onChange(null);
      return;
    }

    if (/^\d+$/.test(value)) {
      onChange(Number(value));
    }
  };

  const onSubmit = async (values: EventFormValues) => {
    try {
      const payload = {
        ...(eventId ? { tblEventId: values.eventId } : {}),
        tblTenantId: values.tenantId,
        tblEventName: values.eventName.trim(),
        startDate: values.startDate,
        endDate: values.endDate,
        discourageStaffForLeave: values.leaveAction === 'discourage',
        preventStaffForLeave: values.leaveAction === 'prevent',
        maximumNumberOfLeave:
          values.leaveAction === 'prevent'
            ? (values.maxLeaveRequests ?? null)
            : null,
        preventStaffAppliesToId:
          values.leaveType === 'All Leave Type' ? null : values.leaveType,
        discourageStaffForUnavailability:
          values.unavailabilityAction === 'discourage',
        preventStaffForUnavailability:
          values.unavailabilityAction === 'prevent',
        maximumNumberOfUnavailability:
          values.unavailabilityAction === 'prevent'
            ? (values.maxUnavailabilityRequests ?? null)
            : null,
        isDeleted: false,
        createdBy: editData?.createdBy || user?.id,
        addUpdateEventAreaRequests: (values.areas || []).map((areaId) => {
          const area = (allArea || []).find(
            (record) => record.tenantAreaId === areaId,
          );

          const tblEventAreaId = editData?.eventAreaResponse?.find(
            (item: any) => item.tblTenantAreaId === areaId,
          )?.tblEventAreaId;

          return {
            ...(eventId ? { tblEventId: eventId } : {}),
            tblTenantAreaId: areaId,
            tblTenantLocationId: area?.tenantLocationId,
            tblTenantId: values.tenantId,
            ...(tblEventAreaId ? { tblEventAreaId: tblEventAreaId } : {}),
            createdBy: editData?.createdBy || user?.id,
          };
        }),
      };

      const response: any = await addUpdateEvent(payload);

      if (response.error) {
        throw new Error('Something went wrong');
      }

      loadEventList?.();

      const message = eventId ? 'updated' : 'created';
      toast.success(`Event ${message} successfully`);
      handleCloseDrawer();
    } catch (error: any) {
      console.error('Failed to create event', error);
      toast.error('Something went wrong');
    }
  };

  let actionLabel = 'Add New Event';

  if (isSubmitting) {
    actionLabel = 'Saving...';
  } else if (eventId) {
    actionLabel = 'Update Event';
  }

  const renderActions = () => [
    {
      label: 'Cancel',
      onClick: handleCloseDrawer,
      variant: 'dark' as const,
      type: 'button' as const,
      disabled: loading || isSubmitting,
    },
    {
      label: actionLabel,
      onClick: handleSubmit(onSubmit),
      variant: 'primary' as const,
      type: 'submit' as const,
      disabled: loading || isSubmitting,
    },
  ];

  const renderRestrictionFields = (action: 'leave' | 'unavailability') => {
    const isLeave = action === 'leave';
    const actionValue = isLeave ? leaveAction : unavailabilityAction;

    return (
      <div>
        <Grid container py="10px">
          <Grid size={{ xs: 12 }}>
            <RadioGroup
              value={actionValue}
              onChange={(e) => {
                const value = e.target.value as 'discourage' | 'prevent';

                if (isLeave) {
                  setValue('leaveAction', value, { shouldValidate: false });
                  setValue(
                    'maxLeaveRequests',
                    value === 'prevent'
                      ? (maxLeaveRequestsValue ?? null)
                      : null,
                    { shouldValidate: false },
                  );
                } else {
                  setValue('unavailabilityAction', value, {
                    shouldValidate: true,
                  });
                  setValue(
                    'maxUnavailabilityRequests',
                    value === 'prevent'
                      ? (maxUnavailabilityRequestsValue ?? null)
                      : null,
                    { shouldValidate: true },
                  );
                }
              }}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <FormControlLabel
                value="discourage"
                control={<StyledRadio />}
                label={`Discourage staff from taking ${
                  isLeave ? 'leave' : 'unavailability'
                }`}
              />

              <FormControlLabel
                value="prevent"
                control={<StyledRadio />}
                label={`Prevent staff from taking ${
                  isLeave ? 'leave' : 'unavailability'
                }`}
              />
            </RadioGroup>
          </Grid>
        </Grid>
        {/* Inputs Grid */}
        {actionValue === 'prevent' && (
          <Grid container py="2px" size={{ xs: 7 }}>
            {isLeave && (
              <Grid size={{ xs: 12 }} ml={3.5} pb={2}>
                <label htmlFor="leaveType" className="form-label">
                  Applies to
                </label>
                <Controller
                  name="leaveType"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      {...field}
                      value={field.value || ''}
                      options={leaveTypeOptions}
                      placeholder="Applies to"
                      disabled={actionValue !== 'prevent'}
                      error={!!errors.leaveType}
                      searchConfig={{ placeholder: 'Search leave type' }}
                    />
                  )}
                />
                {errors.leaveType && (
                  <FormHelperText error>
                    {errors.leaveType.message}
                  </FormHelperText>
                )}
              </Grid>
            )}

            {/* Maximum Requests */}
            <Grid size={{ xs: 12 }} ml={3.5}>
              <label
                htmlFor={
                  isLeave ? 'maxLeaveRequests' : 'maxUnavailabilityRequests'
                }
                className="form-label"
              >
                Maximum number of requests
              </label>
              <Controller
                name={
                  isLeave ? 'maxLeaveRequests' : 'maxUnavailabilityRequests'
                }
                control={control}
                render={({ field }) => (
                  <TextField
                    onInput={allowOnlyDigits}
                    fullWidth
                    size="small"
                    placeholder="Enter Max number of requests"
                    value={
                      actionValue === 'prevent' ? (field.value ?? null) : null
                    }
                    onChange={(e) =>
                      handleNumericChange(e.target.value, field.onChange)
                    }
                    disabled={actionValue !== 'prevent'}
                    error={Boolean(
                      errors[
                        isLeave
                          ? 'maxLeaveRequests'
                          : 'maxUnavailabilityRequests'
                      ],
                    )}
                    helperText={
                      errors[
                        isLeave
                          ? 'maxLeaveRequests'
                          : 'maxUnavailabilityRequests'
                      ]?.message
                    }
                  />
                )}
              />
            </Grid>
          </Grid>
        )}
      </div>
    );
  };

  const editEventName =
    locationOptions.find((item) => item.value === tenantLocationId)?.label ??
    '';
  // Event Title
  const editSuffix = editEventName ? ` On ${editEventName}` : '';
  const title = eventId ? `Edit Event${editSuffix}` : 'Add Event';

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <PrimaryOffCanvas
          title={title}
          width="717px"
          side="right"
          open={openDrawer}
          onClose={handleCloseDrawer}
          actions={renderActions()}
        >
          {loading ? (
            <CircularProgress className={classes.circularProgress} />
          ) : (
            <div className="form-container">
              <div className="inner-form-section">
                <div className="form-group">
                  <InformationTooltipIcon
                    title="Event name"
                    labelName="Event name"
                  />
                  <ControllerTextField
                    name="eventName"
                    id="event-name"
                    type="text"
                    color="info"
                    size="small"
                    control={control}
                    errors={errors}
                    placeholder="Event name"
                    maxLength={100}
                  />
                </div>
                <Grid container spacing={2}>
                  {!tenantLocationId && (
                    <Grid size={{ xs: 12 }}>
                      <label htmlFor="locations" className="form-label">
                        Choose Locations which the event applies to{''}
                        <span style={{ color: 'red' }}> *</span>
                      </label>
                      <Controller
                        name="locations"
                        control={control}
                        render={({ field }) => {
                          const selected = (field.value || []).map(
                            (id: string) => ({
                              value: String(id),
                              label: locationNameMap[String(id)] ?? String(id),
                            }),
                          );
                          return (
                            <MultiSelectDropdownChip
                              anchorEl={locationAnchorEl}
                              setAnchorEl={setLocationAnchorEl}
                              selectedQualification={selected}
                              setSelectedQualification={(next) => {
                                const resolved =
                                  typeof next === 'function'
                                    ? next(
                                        field.value.map((v: string) => ({
                                          label: v,
                                          value: v,
                                        })),
                                      )
                                    : next;

                                field.onChange(
                                  resolved.map((i) => String(i.value)),
                                );
                              }}
                              options={locationOptions}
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
                    </Grid>
                  )}
                  <Grid mt={1} size={{ xs: 12 }}>
                    <label className="form-label">
                      Choose specific Area which the event applies to{''}
                      <span style={{ color: 'red' }}> *</span>
                    </label>

                    <Controller
                      name="areas"
                      control={control}
                      render={({ field }) => {
                        const selected = (field.value || []).map(
                          (id: string) => {
                            const opt = areaOptions.find(
                              (o) => String(o.value) === String(id),
                            );
                            return opt
                              ? { value: opt.value, label: opt.label }
                              : { value: id, label: String(id) };
                          },
                        );
                        return (
                          <MultiSelectDropdownChip
                            anchorEl={areaAnchorEl}
                            setAnchorEl={setAreaAnchorEl}
                            selectedQualification={selected}
                            setSelectedQualification={(next) => {
                              const current = selected;
                              const resolved =
                                typeof next === 'function'
                                  ? next(current)
                                  : next;

                              field.onChange(
                                resolved.map((i: ChipOption) =>
                                  String(i.value),
                                ),
                              );
                            }}
                            options={areaOptions}
                            title="Select Area"
                            searchTitle="Search Area"
                            inputPlaceholder="Select Area"
                            error={!!errors.areas}
                          />
                        );
                      }}
                    />
                    {errors.areas && (
                      <FormHelperText error>
                        {errors.areas.message as string}
                      </FormHelperText>
                    )}
                  </Grid>
                </Grid>
                <Grid container spacing={{ xs: 0, md: 2 }}>
                  <Grid size={{ xs: 12, md: 6 }} mt={3}>
                    <div className="form-group">
                      <InformationTooltipIcon
                        title="Event Start Date"
                        labelName="Event Start Date"
                        isRequired={false}
                      />
                      <Controller
                        name="startDate"
                        control={control}
                        render={({ field }) => (
                          <DesktopDatePicker
                            {...field}
                            value={field.value ? dayjs(field.value) : null}
                            onChange={(value) =>
                              field.onChange(
                                value ? value.endOf('day').toISOString() : '',
                              )
                            }
                            format="DD-MM-YYYY"
                            slotProps={{
                              textField: {
                                placeholder: 'Select date',
                                size: 'small',
                                error: !!errors.startDate,
                                helperText: errors.startDate?.message,
                                fullWidth: true,
                              },
                            }}
                          />
                        )}
                      />
                    </div>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }} mt={{ xs: 0, md: 3 }}>
                    <div className="form-group">
                      <InformationTooltipIcon
                        title="Event End Date"
                        labelName="Event End Date"
                        isRequired={false}
                      />
                      <Controller
                        name="endDate"
                        control={control}
                        render={({ field }) => (
                          <DesktopDatePicker
                            {...field}
                            value={field.value ? dayjs(field.value) : null}
                            onChange={(value) =>
                              field.onChange(
                                value ? value.endOf('day').toISOString() : '',
                              )
                            }
                            minDate={
                              startDateValue ? dayjs(startDateValue) : undefined
                            }
                            format="DD-MM-YYYY"
                            slotProps={{
                              textField: {
                                placeholder: 'Select date',
                                size: 'small',
                                error: !!errors.endDate,
                                helperText: errors.endDate?.message,
                                fullWidth: true,
                              },
                            }}
                          />
                        )}
                      />
                    </div>
                  </Grid>
                </Grid>
              </div>
              <div className="form-group">
                <div className="inner-form-section">
                  {renderRestrictionFields('leave')}
                  {renderRestrictionFields('unavailability')}
                </div>
              </div>
            </div>
          )}
        </PrimaryOffCanvas>
      </LocalizationProvider>
    </form>
  );
};

export default AddEventForm;
