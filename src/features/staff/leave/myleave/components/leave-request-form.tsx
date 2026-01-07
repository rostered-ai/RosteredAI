/* eslint-disable check-file/filename-naming-convention */
import {
  MenuItem,
  Select,
  RadioGroup,
  FormControlLabel,
  Radio,
  Typography,
  TextareaAutosize,
  Grid,
  radioClasses,
  FormHelperText,
  GlobalStyles,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import {
  DatePicker,
  TimePicker,
  LocalizationProvider,
} from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

import FilterCaret from '@/assets/FilterCaret.svg';
import MultiFileUploaderCard from '@/components/ui/logo-uploader/variants/MultiFileUploaderCard';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { getStaffAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';

import {
  calculateTotalHours,
  validateAllLeaveFields,
} from '../utils/validateLeaveForm';

import ReviewHoursTable, { Area, DateEntry } from './review-hours-table';

dayjs.extend(isSameOrBefore);

export const dummyLeaveTypes = [
  { value: 'annual', label: 'Annual Leave' },
  { value: 'compassionate', label: 'Compassionate Leave' },
  { value: 'long_service', label: 'Long Service Leave' },
  { value: 'parental', label: 'Parental Leave' },
  { value: 'personal', label: `Personal/Carer's Leave` },
  { value: 'public', label: 'Public Holiday(Paid/Not Worked)' },
  { value: 'unpaid', label: 'Unpaid Leave' },
];

export type DurationType = 'full_day' | 'part_day' | 'multiple_day';

export type LeaveReviewRow = {
  type: DurationType;
  isEditing: boolean;
  date: string;
  inputType: 'hours' | 'time';
  hours?: number;
  startTime: string;
  endTime: string;
  area: any;
  areaData?: any;
  globalArea?: any;
};

export interface FormFields {
  // tblStaffId: any;
  selectedStaff: any;
  startDate: Dayjs | string | null;
  durationType: DurationType;
  partDayStart?: Dayjs | string | null;
  partDayEnd?: Dayjs | string | null;
  endDate?: Dayjs | string | null;
  leaveType: string;
  reason: string;
  attachment: any;
  uploadedFiles: any[];
  imageFile: any;
  staffDailyHours: number;
  leaveReviewData?: LeaveReviewRow[];
  globalArea?: any;
}

interface LeaveRequestFormProps {
  formData: FormFields;
  errors?: Record<string, string>;
  onChange: (field: string, value: any) => void;
  onSubmit?: () => void;
  handleButtonClick: any;
  handleRemoveProfilePic: any;
  submitting?: boolean;
  requestHours: any;
}

export type LeaveRequestFormPanelHandle = {
  validateAndGetData: () => {
    valid: boolean;
    data?: FormFields;
    errors: Record<string, string>;
  };
};

const LeaveRequestForm = forwardRef<
  LeaveRequestFormPanelHandle,
  LeaveRequestFormProps
>(
  (
    {
      formData,
      onChange,
      errors: externalErrors,
      handleButtonClick,
      handleRemoveProfilePic,
      submitting,
      requestHours,
    },
    ref,
  ) => {
    const employee = getStaffAI();
    const [allStaff, setAllStaff] = useState<any[]>([]);
    const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
    const [internalErrors, setInternalErrors] = useState<
      Record<string, string>
    >({});

    const [areas, setAreas] = useState<Area[]>([]);

    const [leaveReviewData, setLeaveReviewData] = useState<DateEntry[]>([]);
    const formattedHours = calculateTotalHours(formData.leaveReviewData || []);
    useImperativeHandle(ref, () => ({
      validateAndGetData: () => {
        const newErrors = validateAllLeaveFields(formData);
        setInternalErrors(newErrors);

        let tableError: string | null = null;

        for (const row of formData.leaveReviewData || []) {
          if (!row.area) {
            tableError = 'Area is required.';
            break;
          }

          if (row.inputType === 'hours') {
            if (row.hours == null || isNaN(row.hours) || row.hours === 0) {
              tableError = 'Hours are required.';
              break;
            } else if (row.hours > 24) {
              tableError = 'Hours cannot exceed 24.';
              break;
            }
          }

          if (row.inputType === 'time') {
            if (!row.startTime || !row.endTime) {
              tableError = 'Start and end time are required.';
              break;
            }

            const start = dayjs(`2023-01-01 ${row.startTime}`);
            const end = dayjs(`2023-01-01 ${row.endTime}`);

            if (!start.isBefore(end)) {
              tableError =
                'Please ensure the start time is earlier than the end time.';
              break;
            }
          }
        }

        if (tableError) {
          newErrors.leaveReviewData = tableError;
        }

        const isValid = Object.keys(newErrors).length === 0;

        return {
          valid: isValid,
          data: isValid ? formData : undefined,
          errors: newErrors,
        };
      },
    }));

    const getError = (field: string): string | undefined => {
      const external = externalErrors?.[field];
      if (external !== undefined) return external;

      const internal = internalErrors?.[field];
      if (internal !== undefined) return internal;

      return undefined;
    };

    const errors = (field: string): string | undefined => {
      return getError(field);
    };

    const prevDurationTypeRef = useRef<string | null>(null);

    useEffect(() => {
      const prevType = prevDurationTypeRef.current;
      const currentType = formData.durationType;

      if (prevType && prevType !== currentType) {
        // ✅ durationType actually changed
        setLeaveReviewData([]);
      }

      // Update ref to latest durationType
      prevDurationTypeRef.current = currentType;
    }, [formData.durationType]);

    useEffect(() => {
      const generateDateEntries = () => {
        if (!formData.startDate || !formData.durationType) return;

        const start = dayjs(formData.startDate);
        const end =
          formData.durationType === 'multiple_day' && formData.endDate
            ? dayjs(formData.endDate)
            : start;

        const dates: string[] = [];
        let current = start;

        while (current.isSameOrBefore(end, 'day')) {
          dates.push(current.format('YYYY-MM-DD'));
          current = current.add(1, 'day');
        }

        const entries: LeaveReviewRow[] = dates.map((date) => {
          const savedEntry = formData.leaveReviewData?.find(
            (e: any) => e.date === date,
          );

          const common = {
            date,
            area: areas.length > 0 ? areas[0]?.tenantAreaId : null,
            areaData: areas.length > 0 ? areas[0] : null,
            globalArea: formData.leaveReviewData?.[0]?.globalArea,
            type: formData.durationType,
            isEditing: true,
          };

          if (savedEntry && formData.durationType !== 'part_day') {
            return {
              ...common,
              inputType: savedEntry.inputType,
              hours: savedEntry.hours,
              startTime: savedEntry.startTime,
              endTime: savedEntry.endTime,
            };
          }

          // no saved entry fallback logic
          if (formData.durationType === 'part_day') {
            const start = dayjs(`1970-01-01T${formData.partDayStart}`);
            const end = dayjs(`1970-01-01T${formData.partDayEnd}`);
            const hours = end.diff(start, 'minute') / 60;
            return {
              ...common,
              inputType: 'time',
              hours,
              startTime: start.format('HH:mm'),
              endTime: end.format('HH:mm'),
            };
          }

          // full_day or multiple_day
          const startTime = '09:00';
          const hours = formData.staffDailyHours ?? 8.0;
          const endTime = dayjs(`${date} ${startTime}`)
            .add(hours, 'hour')
            .format('HH:mm');

          return {
            ...common,
            inputType: 'hours',
            hours,
            startTime,
            endTime,
          };
        });

        setLeaveReviewData(entries);
      };

      generateDateEntries();
    }, [
      formData.startDate,
      formData.endDate,
      formData.durationType,
      formData.partDayStart,
      formData.partDayEnd,
      formData.staffDailyHours,
      areas,
    ]);

    useEffect(() => {
      if (leaveReviewData?.[0]) {
        const start = dayjs(leaveReviewData[0].startTime, 'HH:mm');
        const end = dayjs(leaveReviewData[0].endTime, 'HH:mm');

        const isValidStart = start.isValid();
        const isValidEnd = end.isValid();

        if (isValidStart && isValidEnd) {
          const formattedStart = start ? start.format('HH:mm') : '';
          const formattedEnd = end ? end.format('HH:mm') : '';

          onChange?.('partDayStart', formattedStart);
          onChange?.('partDayEnd', formattedEnd);
        } else {
          console.error('Invalid part day start or end time:', {
            startTime: leaveReviewData[0].startTime,
            endTime: leaveReviewData[0].endTime,
            partDayStart: formData.partDayStart,
            partDayEnd: formData.partDayEnd,
          });
        }
      }

      onChange('leaveReviewData', leaveReviewData);
    }, [leaveReviewData, formData.durationType]);

    useEffect(() => {
      const fetchAreas = async () => {
        try {
          const responseArea: any = await getData(
            'tenant',
            `/api/Tenant/get-area?TenantID=${employee?.tenantId}`,
          );

          setAreas(responseArea);
        } catch (error) {
          console.error('Error fetching areas:', error);
        }
      };
      fetchAreas();
    }, []);

    useEffect(() => {
      (async () => {
        try {
          const responseLookup: any = await getData(
            'staff',
            '/get-look-up?LookUpTypeId=E61B0F32-5234-4D03-9256-01F88E67AD7B', //3
          );
          setLeaveTypes(responseLookup);
        } catch (err) {
          console.error(err);
        }
      })();
    }, []);

    const renderDurationFields = () => {
      switch (formData.durationType) {
        case 'part_day':
          return (
            <Grid container spacing={2} className="my-2 py-2">
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Grid item xs={6}>
                  <label htmlFor="#start-time" className="form-label">
                    Start Time <span style={{ color: 'red' }}>*</span>
                  </label>
                  <TimePicker
                    value={
                      formData.partDayStart
                        ? dayjs(
                            `${formData.startDate}T${formData.partDayStart}`,
                          )
                        : null
                    }
                    onChange={(date) => {
                      const newTime = date ? date.format('HH:mm') : '';
                      onChange?.('partDayStart', newTime);
                    }}
                    minutesStep={1}
                    slotProps={{
                      textField: {
                        error: !!errors('partDayStart'),

                        sx: {
                          '& .MuiOutlinedInput-root': {
                            height: '50px',
                            borderRadius: '10px',
                            background: '#fff',
                            paddingRight: '30px',
                          },
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderRadius: '12px',
                          },
                          '& .MuiSvgIcon-root': {
                            fill: '#01ADEF',
                            width: '18px',
                            height: '18px',
                          },
                          '& .MuiFormHelperText-root': {
                            marginLeft: 1,
                            marginRight: 0,
                          },
                        },
                      },
                      popper: {
                        sx: {
                          '& .MuiMultiSectionDigitalClockSection-root': {
                            minWidth: 60,
                          },
                          '& .MuiMultiSectionDigitalClockSection-root:nth-of-type(3)':
                            {
                              // overflow: 'hidden',
                              // pointerEvents: 'none',
                              opacity: 1,
                            },
                        },
                      },
                    }}
                  />

                  {errors('partDayStart') && (
                    <FormHelperText error={!!errors('partDayStart')}>
                      {errors('partDayStart')}
                    </FormHelperText>
                  )}
                </Grid>
                <Grid item xs={6}>
                  <label htmlFor="#end-time" className="form-label">
                    End Time <span style={{ color: 'red' }}>*</span>
                  </label>
                  <TimePicker
                    value={
                      formData.partDayEnd
                        ? dayjs(`${formData.startDate}T${formData.partDayEnd}`)
                        : null
                    }
                    onChange={(date) => {
                      const newTime = date ? date.format('HH:mm') : '';
                      onChange?.('partDayEnd', newTime);
                    }}
                    slotProps={{
                      textField: {
                        error: !!errors('partDayStart'),
                        sx: {
                          '& .MuiOutlinedInput-root': {
                            height: '50px',
                            borderRadius: '10px',
                            background: '#fff',
                            paddingRight: '30px',
                          },
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderRadius: '12px',
                          },
                          '& .MuiSvgIcon-root': {
                            fill: '#01ADEF',
                            width: '18px',
                            height: '18px',
                          },
                          '& .MuiFormHelperText-root': {
                            marginLeft: 1,
                            marginRight: 0,
                          },
                        },
                      },
                      popper: {
                        sx: {
                          '& .MuiMultiSectionDigitalClockSection-root': {
                            minWidth: 60,
                          },
                        },
                      },
                    }}
                  />
                </Grid>
              </LocalizationProvider>
            </Grid>
          );
        case 'multiple_day':
          return (
            <Grid container spacing={2} className="py-2">
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <div className="form-group override-margin-leave !mb-0 ms-3 w-full">
                  <label htmlFor="#middle-name" className="form-label">
                    Finish Date <span style={{ color: 'red' }}>*</span>
                  </label>
                  <DatePicker
                    format="DD-MM-YYYY" // 👈 This controls display format
                    value={formData.endDate ? dayjs(formData.endDate) : null}
                    onChange={(date) => {
                      const newDate = date ? date.format('YYYY-MM-DD') : '';
                      onChange?.('endDate', newDate);
                    }}
                    slotProps={{
                      textField: {
                        error: !!errors('endDate'),
                        helperText: errors('endDate'),
                        sx: {
                          '& .MuiOutlinedInput-root': {
                            height: '50px',
                            borderRadius: '10px',
                            background: '#fff',
                            paddingRight: '30px',
                          },
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderRadius: '12px',
                          },
                          '& .MuiSvgIcon-root': {
                            fill: '#01ADEF',
                            width: '18px',
                            height: '18px',
                          },
                          '& .MuiFormHelperText-root': {
                            marginLeft: 1,
                            marginRight: 0,
                          },
                        },
                      },
                      popper: {
                        sx: {
                          '& .MuiMultiSectionDigitalClockSection-root': {
                            minWidth: 80, // or more, adjust as needed
                          },
                        },
                      },
                    }}
                    // minDate={
                    //   formData.startDate
                    //     ? dayjs(formData.startDate).add(1, 'day')
                    //     : undefined
                    // }
                    // maxDate={
                    //   formData.startDate
                    //     ? dayjs(formData.startDate).add(2, 'year')
                    //     : undefined
                    // }
                  />
                </div>
              </LocalizationProvider>
            </Grid>
          );
        default:
          return null;
      }
    };

    const CustomRadio = styled((props) => <Radio {...props} />)(
      ({ theme }) => ({
        color: '#01ADEF',
        padding: 4,
        [`&.${radioClasses.checked}`]: {
          color: '#01ADEF',
        },
        '& svg': {
          fontSize: '20px', // reduce the icon size
        },
      }),
    );

    const errorRowIndexes = (formData?.leaveReviewData ?? [])
      .map((row, index) => {
        const start = dayjs(`2023-01-01 ${row.startTime}`);
        const end = dayjs(`2023-01-01 ${row.endTime}`);
        return !start.isBefore(end) ? index : null;
      })
      .filter((i) => i !== null);
    console.log(leaveReviewData, 'leaveReviewData');
    return (
      <div
        className="form-container flex flex-col bg-[#F4FCFF]"
        style={{ marginLeft: '3px' }}
      >
        <div className="inner-form-section flex-1 overflow-auto p-5">
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <GlobalStyles
              styles={{
                '.MuiMultiSectionDigitalClockSection-root': {
                  scrollbarWidth: 'none', // Firefox
                  msOverflowStyle: 'none', // IE/Edge
                },
                '.MuiMultiSectionDigitalClockSection-root::-webkit-scrollbar': {
                  display: 'none', // Chrome, Safari, Edge
                },

                // Selected hour/minute/AMPM in TimePicker
                '.MuiClockPicker-root .Mui-selected': {
                  backgroundColor: '#01ADEF !important', // your system theme color
                  color: '#fff',
                },

                // Selected section in multi-section digital clock
                '.MuiMultiSectionDigitalClockSection-item.Mui-selected': {
                  backgroundColor: '#01ADEF !important',
                  color: '#fff',
                },

                // Selected day in DatePicker
                '.MuiPickersDay-root.Mui-selected': {
                  backgroundColor: '#01ADEF !important',
                  color: '#fff',
                },

                // Focused outline color (text fields, etc.)
                '.MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline':
                  {
                    borderColor: '#01ADEF !important',
                  },

                // Clock pointer and thumb
                '.MuiClock-pin': {
                  backgroundColor: '#01ADEF',
                },
                '.MuiClockPointer-thumb': {
                  backgroundColor: '#01ADEF',
                },
                '.MuiClockPointer-root': {
                  backgroundColor: '#01ADEF',
                },
              }}
            />

            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <h5>When does the leave start?</h5>
              <div className="form-group override-margin-leave">
                <label htmlFor="#middle-name" className="form-label">
                  Select Date <span style={{ color: 'red' }}>*</span>
                </label>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    format="DD-MM-YYYY" // 👈 This controls display format
                    value={
                      formData?.startDate ? dayjs(formData?.startDate) : null
                    }
                    onChange={(date) => {
                      const newDate = date ? date.format('YYYY-MM-DD') : '';
                      onChange?.('startDate', newDate);
                    }}
                    slotProps={{
                      textField: {
                        error: !!errors('startDate'),
                        helperText: errors('startDate'),

                        sx: {
                          '& .MuiOutlinedInput-root': {
                            height: '50px',
                            borderRadius: '10px',
                            background: '#fff',
                            paddingRight: '30px',
                          },
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderRadius: '12px',
                          },
                          '& .MuiSvgIcon-root': {
                            fill: '#01ADEF',
                            width: '18px',
                            height: '18px',
                          },
                          '& .MuiFormHelperText-root': {
                            marginLeft: 1,
                            marginRight: 0,
                          },
                        },
                      },
                      popper: {
                        sx: {
                          '& .MuiMultiSectionDigitalClockSection-root': {
                            minWidth: 80, // or more, adjust as needed
                          },
                        },
                      },
                    }}
                    // minDate={dayjs(today)}
                  />
                </LocalizationProvider>
              </div>
            </Grid>

            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <h5>Duration</h5>
              <div className="form-group override-margin-leave ms-1">
                <RadioGroup
                  row
                  value={formData.durationType}
                  onChange={(e) => onChange?.('durationType', e.target.value)}
                >
                  <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                    <FormControlLabel
                      sx={{
                        marginBottom: '0px',
                      }}
                      value="full_day"
                      control={<CustomRadio />}
                      label={
                        <Typography
                          sx={{
                            color: '#222222',
                            fontFamily: 'DM Sans',
                            fontSize: '16px',
                            lineHeight: '16px',
                            fontWeight: 400,
                            marginLeft: '4px',
                          }}
                        >
                          Full Day
                        </Typography>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                    <FormControlLabel
                      sx={{
                        marginBottom: '3px',
                      }}
                      value="part_day"
                      control={<CustomRadio />}
                      label={
                        <Typography
                          sx={{
                            color: '#222222',
                            fontFamily: 'DM Sans',
                            fontSize: '16px',
                            lineHeight: '16px',
                            fontWeight: 400,
                            marginLeft: '4px',
                          }}
                        >
                          Part Day
                        </Typography>
                      }
                    />

                    {formData.durationType === 'part_day' &&
                      renderDurationFields()}
                  </Grid>
                  <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                    <FormControlLabel
                      sx={{
                        marginBottom: '0px',
                      }}
                      value="multiple_day"
                      control={<CustomRadio />}
                      label={
                        <Typography
                          sx={{
                            color: '#222222',
                            fontFamily: 'DM Sans',
                            fontSize: '16px',
                            lineHeight: '16px',
                            fontWeight: 400,
                            marginLeft: '4px',
                          }}
                        >
                          Multiple Days
                        </Typography>
                      }
                    />
                  </Grid>
                  {formData.durationType === 'multiple_day' &&
                    renderDurationFields()}
                </RadioGroup>
              </div>
            </Grid>

            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <div className="mb-4 w-fit rounded-3xl bg-[#E6F7FD] px-4 py-2">
                <Typography
                  sx={{
                    color: '#222',
                    fontFamily: 'DM Sans',
                    fontSize: '18px',
                    lineHeight: '100%',
                  }}
                >
                  This request will use {formattedHours}hrs
                </Typography>
              </div>
            </Grid>

            <Grid item xs={12}>
              <h5>
                Leave types <span style={{ color: 'red' }}>*</span>
              </h5>
              <div className="form-group override-margin-leave">
                <SearchableSelect
                  name="leaveType"
                  options={dummyLeaveTypes}
                  value={formData?.leaveType || ''}
                  onChange={(e: any) => {
                    onChange?.('leaveType', e.target.value);
                  }}
                  error={!!errors('leaveType')}
                  placeholder="Select leave type"
                  isLoading={dummyLeaveTypes.length === 0} // 👈 Optional: if your component supports it
                  disabled={dummyLeaveTypes.length === 0} // 👈 Disable until data is ready
                  className="select-button bg-white"
                  searchConfig={{
                    placeholder: 'Search leave Type',
                  }}
                />
                {errors('leaveType') && (
                  <FormHelperText error={!!errors('leaveType')}>
                    {errors('leaveType')}
                  </FormHelperText>
                )}
                {/* <RadioGroup
                  value={formData.leaveType}
                  onChange={(e) => onChange?.('leaveType', e.target.value)}
                >
                  {dummyLeaveTypes.map((type) => (
                    <FormControlLabel
                      sx={{
                        marginBottom: '3px',
                        width: 'fit-content', // Only takes necessary space
                        marginRight: 'auto', // Keeps left alignment
                      }}
                      key={type.value}
                      value={type.value}
                      control={<CustomRadio />}
                      label={
                        <Typography
                          sx={{
                            color: '#222222',
                            fontFamily: 'DM Sans',
                            fontSize: '16px',
                            lineHeight: '16px',
                            fontWeight: 400,
                            marginLeft: '4px',
                          }}
                        >
                          {type.label}
                        </Typography>
                      }
                    />
                  ))}
                  {errors('leaveType') && (
                    <FormHelperText error={!!errors('leaveType')}>
                      {errors('leaveType')}
                    </FormHelperText>
                  )}
                </RadioGroup> */}
              </div>
            </Grid>

            <Grid item xs={12} className="mb-4">
              <h5>Review leave hours</h5>

              {leaveReviewData.length > 0 ? (
                <div className="form-group leave-table-animate override-margin-leave mb-4 ms-1">
                  <ReviewHoursTable
                    areas={areas}
                    dateEntries={leaveReviewData}
                    onChange={setLeaveReviewData}
                    durationType={formData.durationType}
                    highlightedRows={errorRowIndexes}
                  />

                  {/* {errorRowIndexes.length > 0 && (
                    <FormHelperText error={!!internalErrors.leaveReviewData}>
                      {internalErrors.leaveReviewData}
                    </FormHelperText>
                  )} */}
                </div>
              ) : (
                <Typography
                  variant="body2"
                  color="textSecondary"
                  sx={{ ml: 1, mb: 2, pt: 2 }}
                >
                  No leave review entries to display.
                </Typography>
              )}
            </Grid>

            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <h5>
                Reason for leave <span style={{ color: 'red' }}>*</span>
              </h5>
              <div className="form-group override-margin-leave">
                <TextareaAutosize
                  className="custom-leave-textarea"
                  minRows={3}
                  placeholder="Enter reason"
                  style={{
                    width: '100%',
                    padding: 8,
                    border: `1px solid ${errors('reason') ? '#d32f2f' : '#BBBBBB'}`,
                    outline: 'none',
                    borderRadius: '12px',
                  }}
                  value={formData.reason}
                  onChange={(e) => onChange?.('reason', e.target.value)}
                />
                {errors('reason') && (
                  <FormHelperText error sx={{ marginTop: '0px !important' }}>
                    {errors('reason')}
                  </FormHelperText>
                )}
              </div>
            </Grid>
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <MultiFileUploaderCard
                savedFiles={formData?.uploadedFiles}
                maxFiles={5}
                onChange={handleButtonClick}
                onRemove={handleRemoveProfilePic}
                placeholder="Upload a new file"
              />
            </Grid>
          </Grid>
        </div>
      </div>
    );
  },
);

export default LeaveRequestForm;
