import React, { useEffect, useMemo, useState } from 'react';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { holidayFormSchema, HolidayFormSchemaType } from './schema';
import ControllerTextField from '@/features/auth/components/location-area/updatedAddLocation/ControllerTextField';
import { FieldLimits } from '@/constants/fieldLimits';
import {
  Button,
  CircularProgress,
  FormHelperText,
  Grid2 as Grid,
  TextareaAutosize,
  Typography,
} from '@mui/material';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DesktopDatePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import deleteIcon from '@/assets/deleteIcon.svg';
import AddIcon from '@/assets/AddIcon.svg';
import { HolidayPanelProps } from './type';
import { getData } from '@/services/apiservices';
import classes from '../../tenant-components/TenantRegistrationMain.module.css';
import { getAdminAI } from '@/lib/auth';
import { toast } from 'react-toastify';
import {
  addUpdateAdminHoliday,
  getAdminHolidayDetails,
} from './api/holiday_api';

const AddUpdateHolidayTemplate = ({
  holidayId = null,
  open,
  onClose,
}: HolidayPanelProps) => {
  const admin = getAdminAI();
  const [isLoading, setIsLoading] = useState(false);
  const [isFormLoading, setIsFormLoading] = useState(false);
  const [rawCountryList, setRawCountryList] = useState<any[]>([]);
  const [rawStateList, setRawStateList] = useState<any[]>([]);

  const title = holidayId ? 'Update' : 'Create';

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<HolidayFormSchemaType>({
    resolver: zodResolver(holidayFormSchema),
    defaultValues: {
      templateName: '',
      description: '',
      country: '',
      state: '',
      year: dayjs().year().toString(),
      holidays: [
        {
          holidayName: '',
          date: '',
        },
      ],
    },
    mode: 'all',
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'holidays',
  });

  const selectedYear = useWatch({
    control,
    name: 'year',
  });

  const minHolidayDate = selectedYear
    ? dayjs(`${selectedYear}-01-01`)
    : undefined;

  const maxHolidayDate = selectedYear
    ? dayjs(`${selectedYear}-12-31`)
    : undefined;

  useEffect(() => {
    (async () => {
      try {
        setIsLoading(true);
        if (holidayId) {
          const result: any = await getAdminHolidayDetails(holidayId);

          reset({
            templateName: result?.templateName || '',
            description: result?.description || '',
            country: result?.countryId || '',
            state: result?.stateId || '',
            year: result?.year || '',
            holidays:
              result?.holidayDateDetails?.length > 0
                ? result.holidayDateDetails.map((h: any) => ({
                    holidayName: h.holidayName,
                    date: h.date, // already ISO string
                  }))
                : [
                    {
                      holidayName: '',
                      date: '',
                    },
                  ],
          });
        }
        const resultCountryList: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=5E7C6E9C-1E35-4B7F-BFAE-E512DD415898',
        );

        setRawCountryList(resultCountryList);

        if (!holidayId && resultCountryList?.length > 0) {
          setValue('country', resultCountryList[0].tblLookUpId, {
            shouldValidate: true,
            shouldDirty: false,
          });
        }

        const resultStateList: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=E61B0F32-5234-4D03-9256-01F88E67AD7B',
        );

        setRawStateList(resultStateList);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [holidayId]);

  const countryList = useMemo(
    () =>
      rawCountryList.map((item) => ({
        label: item?.name,
        value: item?.tblLookUpId,
      })),
    [rawCountryList],
  );

  const stateList = useMemo(
    () =>
      rawStateList.map((item) => ({
        label: item?.name,
        value: item?.tblLookUpId,
      })),
    [rawStateList],
  );

  const onSubmit = async (data: HolidayFormSchemaType) => {
    try {
      setIsFormLoading(true);

      const payload = {
        ...(holidayId && { tblHolidayId: holidayId }),
        templateName: data.templateName,
        description: data.description,
        countryId: data.country,
        stateId: data.state,
        year: data.year,
        addUpdateAdminPublicHolidayDates: data.holidays.map((h: any) => ({
          ...(h.tblHolidayDateId && {
            tblHolidayDateId: h.tblHolidayDateId,
            tblHolidayId: holidayId,
          }),
          holidayName: h.holidayName,
          date: h.date,
          createdBy: admin?.id,
        })),
        isActive: true,
        createdBy: admin?.id,
      };

      await addUpdateAdminHoliday(payload);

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

  const renderActions = () => [
    {
      label: 'Cancel',
      onClick: () => {
        onClose(false);
      },
      variant: 'dark' as const,
      type: 'button' as const,
      disabled: isLoading || isFormLoading,
    },
    {
      label: `${title} Template`,
      onClick: handleSubmit(onSubmit),
      variant: 'primary' as const,
      type: 'submit' as const,
      disabled: isLoading || isFormLoading,
    },
  ];
  return (
    <PrimaryOffCanvas
      title={`${title} Holiday Template`}
      width="717px"
      side="right"
      open={open}
      onClose={() => onClose(false)}
      actions={renderActions()}
    >
      {isLoading ? (
        <CircularProgress className={classes.circularProgress} />
      ) : (
        <div className="form-container">
          <div className="inner-form-section">
            <div className="form-group">
              <label htmlFor="locations" className="form-label">
                Template Name {''}
                <span style={{ color: 'red' }}> *</span>
              </label>

              <ControllerTextField
                name="templateName"
                id="template-Name"
                type="text"
                color="info"
                size="small"
                control={control}
                errors={errors}
                placeholder="Enter Template Name"
                maxLength={100}
              />
            </div>
            <div className="form-group">
              <label htmlFor="locations" className="form-label">
                Description {''}
              </label>

              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextareaAutosize
                    name="description"
                    minRows={4}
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
                htmlFor="#country"
                style={{ display: 'block' }}
                className="form-label"
              >
                Country <span style={{ color: 'red' }}>*</span>
              </label>
              <Controller
                name="country"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    name="country"
                    options={countryList}
                    value={field.value || ''}
                    onChange={(value) => field.onChange(value)}
                    error={!!errors.country}
                    placeholder="Select Country"
                    searchConfig={{
                      placeholder: 'Search Country',
                    }}
                  />
                )}
              />
              {typeof errors.country?.message === 'string' && (
                <FormHelperText error>{errors.country.message}</FormHelperText>
              )}
            </div>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <div className="form-group">
                  <label
                    htmlFor="#state"
                    style={{ display: 'block' }}
                    className="form-label"
                  >
                    State <span style={{ color: 'red' }}>*</span>
                  </label>
                  <Controller
                    name="state"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        name="state"
                        options={stateList}
                        value={field.value || ''}
                        onChange={(value) => field.onChange(value)}
                        error={!!errors.state}
                        placeholder="Select State"
                        searchConfig={{
                          placeholder: 'Search State',
                        }}
                      />
                    )}
                  />
                  {typeof errors.state?.message === 'string' && (
                    <FormHelperText error>
                      {errors.state.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <div className="form-group">
                  <label
                    htmlFor="#state"
                    style={{ display: 'block' }}
                    className="form-label"
                  >
                    Year <span style={{ color: 'red' }}>*</span>
                  </label>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name="year"
                      control={control}
                      render={({ field }) => (
                        <DesktopDatePicker
                          {...field}
                          views={['year']}
                          openTo="year"
                          minDate={dayjs().startOf('year')}
                          value={
                            field.value ? dayjs(field.value, 'YYYY') : null
                          }
                          onChange={(value) =>
                            field.onChange(value ? value.format('YYYY') : '')
                          }
                          format="YYYY"
                          slotProps={{
                            textField: {
                              placeholder: 'Select Year',
                              size: 'small',
                              error: !!errors.year,
                              helperText: errors.year?.message,
                              fullWidth: true,
                            },
                          }}
                        />
                      )}
                    />
                  </LocalizationProvider>
                </div>
              </Grid>
            </Grid>
          </div>
          <Typography
            sx={{
              fontFamily: 'DM Sans',
              fontSize: '18px',
              color: '#222222',
              fontWeight: 500,
              marginBottom: '15px',
            }}
          >
            Holiday Listing
          </Typography>
          <div className="inner-form-section">
            {fields.map((field, index) => (
              <Grid
                container
                rowSpacing={1}
                columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                key={field.id}
              >
                <Grid size={{ xs: 12, sm: 6 }}>
                  <div className="form-group">
                    <label htmlFor="locations" className="form-label">
                      Holiday Name {''}
                      <span style={{ color: 'red' }}> *</span>
                    </label>

                    <ControllerTextField
                      name={`holidays.${index}.holidayName`}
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

                <Grid size={{ xs: 8, sm: 4 }}>
                  <div className="form-group">
                    <label htmlFor="locations" className="form-label">
                      Date {''}
                      <span style={{ color: 'red' }}> *</span>
                    </label>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <Controller
                        name={`holidays.${index}.date`}
                        control={control}
                        render={({ field }) => (
                          <DesktopDatePicker
                            {...field}
                            value={field.value ? dayjs(field.value) : null}
                            minDate={minHolidayDate}
                            maxDate={maxHolidayDate}
                            disabled={!selectedYear}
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
                                error: !!errors.holidays?.[index]?.date,
                                helperText:
                                  errors.holidays?.[index]?.date?.message,
                              },
                            }}
                          />
                        )}
                      />
                    </LocalizationProvider>
                  </div>
                </Grid>

                <Grid
                  size={{ xs: 4, sm: 2 }}
                  display="flex"
                  alignItems="flex-start"
                  sx={{ paddingTop: '26px' }}
                >
                  {fields.length - 1 === index && (
                    <div className="mr-4">
                      <Button
                        className="btn btn-outline-primary btn-small copy-btn"
                        onClick={() =>
                          append({
                            holidayName: '',
                            date: '',
                          })
                        }
                        aria-label={`Delete staff ratio ${index + 1}`}
                      >
                        <img
                          src={AddIcon}
                          alt="delete-icon"
                          style={{ marginRight: '0px', marginLeft: '0px' }}
                        />
                      </Button>
                    </div>
                  )}

                  {fields.length > 1 && (
                    <Button
                      className="btn btn-outline-danger btn-small copy-btn"
                      onClick={() => remove(index)}
                      aria-label={`Delete staff ratio ${index + 1}`}
                    >
                      <img
                        src={deleteIcon}
                        alt="delete-icon"
                        style={{ marginRight: '0px', marginLeft: '0px' }}
                      />
                    </Button>
                  )}
                </Grid>
              </Grid>
            ))}
          </div>
        </div>
      )}
    </PrimaryOffCanvas>
  );
};

export default AddUpdateHolidayTemplate;
