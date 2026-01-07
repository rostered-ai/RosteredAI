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
const CalendarIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
  >
    <path
      d="M4.9 0V1.4H9.1V0H10.5V1.4H13.3C13.6866 1.4 14 1.7134 14 2.1V13.3C14 13.6866 13.6866 14 13.3 14H0.7C0.313404 14 0 13.6866 0 13.3V2.1C0 1.7134 0.313404 1.4 0.7 1.4H3.5V0H4.9ZM12.6 7H1.4V12.6H12.6V7ZM4.2 8.4V9.8H2.8V8.4H4.2ZM7.7 8.4V9.8H6.3V8.4H7.7ZM11.2 8.4V9.8H9.8V8.4H11.2ZM3.5 2.8H1.4V5.6H12.6V2.8H10.5V4.2H9.1V2.8H4.9V4.2H3.5V2.8Z"
      fill="#01ADEF"
    />
  </svg>
);
const ClockIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M9 18C4.03725 18 0 13.9628 0 9C0 4.03725 4.03725 0 9 0C13.9628 0 18 4.03725 18 9C18 13.9628 13.9628 18 9 18ZM9 1.5C4.8645 1.5 1.5 4.8645 1.5 9C1.5 13.1355 4.8645 16.5 9 16.5C13.1355 16.5 16.5 13.1355 16.5 9C16.5 4.8645 13.1355 1.5 9 1.5ZM10.875 12.2475C11.2343 12.0405 11.3573 11.5815 11.1495 11.223L9.75 8.799V4.5C9.75 4.086 9.41475 3.75 9 3.75C8.58525 3.75 8.25 4.086 8.25 4.5V9C8.25 9.132 8.2845 9.261 8.3505 9.375L9.8505 11.973C9.99 12.2137 10.2413 12.348 10.5008 12.348C10.6283 12.348 10.7572 12.3157 10.875 12.2475Z"
      fill="#01ADEF"
    />
  </svg>
);
import { styled } from '@mui/material/styles';
import {
  DesktopDatePicker,
  DesktopTimePicker,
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
import { Spinner } from '@/components/ui/spinner';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { FieldLimits } from '@/constants/fieldLimits';
import { getUserAI } from '@/lib/auth';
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
  { value: 'long service', label: 'Long Service Leave' },
  { value: 'parental', label: 'Parental Leave' },
  { value: 'personal', label: `Personal/Carer's Leave` },
  { value: 'public', label: 'Public Holiday(Paid/Not Worked)' },
  { value: 'unpaid', label: 'Unpaid Leave' },
];

export type DurationType = 'full_day' | 'part_day' | 'multiple_day';

export type LeaveReviewRow = {
  type: DurationType;
  isEditing?: boolean;
  date: string;
  inputType: 'hours' | 'time';
  hours: number;
  startTime: string;
  endTime: string;
  area: any;
  areaData?: any;
  tblLeaveRequestBreakdownId?: any;

  globalArea?: any;
};

export interface FormFields {
  tblStaffId: any;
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
  staffOptions: any[];
  leaveTypes: any[];
  isEditMode?: boolean;
}
interface LeaveType {
  name: string;
}
export type LeaveRequestFormPanelHandle = {
  validateAndGetData: () => {
    valid: boolean;
    data?: FormFields;
    errors: Record<string, string>;
  };
};

const LeaveRequestFormPanel = forwardRef<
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
      isEditMode = false,
    },
    ref,
  ) => {
    const id: any = getUserAI();
    const [allStaff, setAllStaff] = useState<any[]>([]);
    const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
    const [internalErrors, setInternalErrors] = useState<
      Record<string, string>
    >({});

    const [areas, setAreas] = useState<Area[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [leaveReviewData, setLeaveReviewData] = useState<DateEntry[]>([]);
    console.log(leaveReviewData, 'leaveReviewData');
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
            tblLeaveRequestBreakdownId:
              savedEntry?.tblLeaveRequestBreakdownId ||
              '00000000-0000-0000-0000-000000000000',
          };

          if (savedEntry && formData.durationType !== 'part_day') {
            return {
              ...common,
              inputType: savedEntry.inputType,
              hours: savedEntry.hours,
              startTime: savedEntry.startTime,
              endTime: savedEntry.endTime,
              area: savedEntry.area || common.area,
              areaData: savedEntry.areaData || common.areaData,
              globalArea: savedEntry.globalArea || common.globalArea,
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

    // useEffect(() => {
    //   if (leaveReviewData?.[0]) {
    //     const start = dayjs(leaveReviewData[0].startTime, 'HH:mm');
    //     const end = dayjs(leaveReviewData[0].endTime, 'HH:mm');

    //     const isValidStart = start.isValid();
    //     const isValidEnd = end.isValid();

    //     if (isValidStart && isValidEnd) {
    //       const formattedStart = start ? start.format('HH:mm') : '';
    //       const formattedEnd = end ? end.format('HH:mm') : '';

    //       onChange?.('partDayStart', formattedStart);
    //       onChange?.('partDayEnd', formattedEnd);
    //     } else {
    //       console.error('Invalid part day start or end time:', {
    //         startTime: leaveReviewData[0].startTime,
    //         endTime: leaveReviewData[0].endTime,
    //         partDayStart: formData.partDayStart,
    //         partDayEnd: formData.partDayEnd,
    //       });
    //     }
    //   }

    //   onChange('leaveReviewData', leaveReviewData);
    // }, [leaveReviewData, formData.durationType]);

    useEffect(() => {
      // Only sync back to formData if durationType is NOT part_day
      // For part_day, the TimePicker directly controls partDayStart/partDayEnd
      if (formData.durationType !== 'part_day' && leaveReviewData?.[0]) {
        const start = dayjs(leaveReviewData[0].startTime, 'HH:mm');
        const end = dayjs(leaveReviewData[0].endTime, 'HH:mm');

        const isValidStart = start.isValid();
        const isValidEnd = end.isValid();

        if (isValidStart && isValidEnd) {
          const formattedStart = start ? start.format('HH:mm') : '';
          const formattedEnd = end ? end.format('HH:mm') : '';

          // Only update if values actually changed to prevent loops
          if (formData.partDayStart !== formattedStart) {
            onChange?.('partDayStart', formattedStart);
          }
          if (formData.partDayEnd !== formattedEnd) {
            onChange?.('partDayEnd', formattedEnd);
          }
        }
      }

      onChange('leaveReviewData', leaveReviewData);
    }, [leaveReviewData]);

    useEffect(() => {
      (async () => {
        try {
          setLoading(true);
          const staffData = {
            search: '',
            sortBy: 'CreatedDate',
            order: 'desc',
            status: null,
            page: 1,
            pageSize: 200,
            tenantID: id?.tenantId,
          };
          const responseStaff: any = await postData(
            'staff',
            `/api/staff`,
            staffData,
          );
          setAllStaff(responseStaff?.staffResponseListWithoutTotalCount);

          const responseLookup: any = await getData(
            'staff',
            '/get-look-up?LookUpTypeId=28827F6B-3E6A-488B-89E1-D43B1DFD3128', //48
          );
          const format = responseLookup.map((item: any) => ({
            label: item?.name,
            value: item?.name,
          }));
          setLeaveTypes(format);
          const responseArea: any = await getData(
            'tenant',
            `/api/Tenant/get-area?TenantID=${id?.tenantId}`,
          );

          setAreas(responseArea);
          setLoading(false);
        } catch (err) {
          console.error(err);
        }
      })();
    }, []);

    const renderDurationFields = () => {
      switch (formData.durationType) {
        case 'part_day':
          return (
            <div className="radio-input-group">
              <div className="form-container">
                <Grid
                  container
                  rowSpacing={1}
                  columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                >
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      <div className="form-group">
                        <label htmlFor="#start-time" className="form-label">
                          Start Time <span style={{ color: 'red' }}>*</span>
                        </label>
                        <DesktopTimePicker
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
                          className="input-time"
                          minutesStep={1}
                          slots={{ openPickerIcon: ClockIcon }}
                          slotProps={{
                            textField: {
                              error: !!errors('partDayStart'),
                            },
                          }}
                        />
                        {errors('partDayStart') && (
                          <FormHelperText error={!!errors('partDayStart')}>
                            {errors('partDayStart')}
                          </FormHelperText>
                        )}
                      </div>
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      <div className="form-group">
                        <label htmlFor="#end-time" className="form-label">
                          End Time <span style={{ color: 'red' }}>*</span>
                        </label>
                        <DesktopTimePicker
                          value={
                            formData.partDayEnd
                              ? dayjs(
                                  `${formData.startDate}T${formData.partDayEnd}`,
                                )
                              : null
                          }
                          onChange={(date) => {
                            const newTime = date ? date.format('HH:mm') : '';
                            onChange?.('partDayEnd', newTime);
                          }}
                          className="input-time"
                          slots={{ openPickerIcon: ClockIcon }}
                          slotProps={{
                            textField: {
                              error: !!errors('partDayStart'),
                            },
                          }}
                        />
                      </div>
                    </Grid>
                  </LocalizationProvider>
                </Grid>
              </div>
            </div>
          );
        case 'multiple_day':
          return (
            <div className="radio-input-group">
              <div className="form-container">
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <div className="form-group">
                    <label htmlFor="#middle-name" className="form-label">
                      Finish Date <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DesktopDatePicker
                      format="DD-MM-YYYY" // 👈 This controls display format
                      value={formData.endDate ? dayjs(formData.endDate) : null}
                      onChange={(date) => {
                        const newDate = date ? date.format('YYYY-MM-DD') : '';
                        onChange?.('endDate', newDate);
                      }}
                      slots={{ openPickerIcon: CalendarIcon }}
                      slotProps={{
                        textField: {
                          error: !!errors('endDate'),
                          helperText: errors('endDate'),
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
              </div>
            </div>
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

    const allStaffOptions = allStaff
      .filter((s: any) => s.tblStaffId !== undefined && s.tblStaffId !== null)
      .map((s: any) => ({
        label:
          `${s.firstName || ''} ${s.lastName || ''} (+${s.mobileNumber || ''})`.trim(),
        value: s.tblStaffId,
      }));

    const staffOptionsFiltered = allStaffOptions.filter(
      (opt: any) =>
        typeof opt.value === 'string' || typeof opt.value === 'number',
    );
    const validStaffIds = staffOptionsFiltered.map((opt: any) => opt.value);
    const safeStaffValue = validStaffIds.includes(formData?.tblStaffId)
      ? formData.tblStaffId
      : '';

    const leaveTypeOptionsFiltered = leaveTypes.filter(
      (opt: any) =>
        typeof opt.value === 'string' || typeof opt.value === 'number',
    );
    const validLeaveTypeValues = leaveTypeOptionsFiltered.map(
      (opt: any) => opt.value,
    );
    const safeLeaveTypeValue = validLeaveTypeValues.includes(
      formData?.leaveType,
    )
      ? formData.leaveType
      : '';

    return loading ? (
      <div className="inner-form-section flex h-full items-center justify-center">
        <Spinner />
      </div>
    ) : (
      <div className="inner-form-section">
        {!isEditMode && (
          <>
            {' '}
            <h5 className="inner-form-title">
              Who is taking leave? <span style={{ color: 'red' }}>*</span>
            </h5>
            <div className="form-group">
              {allStaff.length === 0 ? (
                <Select
                  displayEmpty
                  IconComponent={() => (
                    <img
                      style={{ marginRight: '15px', pointerEvents: 'none' }}
                      src={FilterCaret}
                      alt="caret"
                    />
                  )}
                  renderValue={(selected) => (
                    <span
                      style={{
                        fontSize: '14px',
                        fontWeight: 400,
                      }}
                    >
                      {'Select staff'}
                    </span>
                  )}
                  sx={{
                    height: '50px',
                    borderRadius: 2,
                    backgroundColor: '#fff',
                    '& .MuiInputBase-root': { borderRadius: '10px' },
                  }}
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: 200,
                        // width: searchConfig?.width || 'auto',
                        width: 'auto', // dynamically set
                      },
                      sx: {
                        '& .MuiMenu-list': {
                          maxHeight: '200px', // Limit height again for list
                          overflowY: 'auto',
                          scrollbarWidth: 'thin', // For Firefox
                          '&::-webkit-scrollbar': {
                            width: '6px',
                          },
                          '&::-webkit-scrollbar-thumb': {
                            backgroundColor: '#888',
                            borderRadius: '4px',
                          },
                          '&::-webkit-scrollbar-thumb:hover': {
                            backgroundColor: '#555',
                          },
                          '&::-webkit-scrollbar-track': {
                            backgroundColor: '#f0f0f0',
                          },
                        },
                      },
                    },
                  }}
                >
                  <MenuItem
                    disabled
                    sx={{
                      whiteSpace: 'normal', // Allows multi-line
                      wordBreak: 'break-word', // Breaks long strings
                      lineHeight: 1.4, // Tighter spacing for multi-line
                    }}
                  >
                    Select staff
                  </MenuItem>
                </Select>
              ) : (
                <SearchableSelect
                  name="tblStaffId"
                  options={staffOptionsFiltered}
                  value={safeStaffValue}
                  onChange={(e) => {
                    const selectedStaff = allStaff.find(
                      (staff) => staff.tblStaffId === e.target.value,
                    );
                    onChange?.('tblStaffId', e.target.value);
                    onChange?.('selectedStaff', selectedStaff);
                  }}
                  error={!!errors('tblStaffId')}
                  placeholder="  Select staff"
                  isLoading={allStaff.length === 0}
                  disabled={allStaff.length === 0}
                  className="select-button bg-white"
                  searchConfig={{
                    placeholder: 'Search staff',
                  }}
                />
              )}

              {errors('tblStaffId') && (
                <FormHelperText error={!!errors('tblStaffId')}>
                  {errors('tblStaffId')}
                </FormHelperText>
              )}
            </div>
          </>
        )}

        <h5 className="inner-form-title">When does the leave start?</h5>
        <div className="form-group">
          <label htmlFor="#middle-name" className="form-label">
            Select Date <span style={{ color: 'red' }}>*</span>
          </label>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DesktopDatePicker
              format="DD-MM-YYYY" // 👈 This controls display format
              value={formData?.startDate ? dayjs(formData?.startDate) : null}
              onChange={(date) => {
                const newDate = date ? date.format('YYYY-MM-DD') : '';
                onChange?.('startDate', newDate);
              }}
              slots={{ openPickerIcon: CalendarIcon }}
              slotProps={{
                textField: {
                  error: !!errors('startDate'),
                  helperText: errors('startDate'),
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
        <h5 className="inner-form-title">Duration</h5>
        <div className="form-group">
          <RadioGroup
            value={formData.durationType}
            onChange={(e) => onChange?.('durationType', e.target.value)}
          >
            <FormControlLabel
              value="full_day"
              control={<CustomRadio />}
              label={<Typography>Full Day</Typography>}
            />
            <FormControlLabel
              value="part_day"
              control={<CustomRadio />}
              label={<Typography>Part Day</Typography>}
            />

            {formData.durationType === 'part_day' && renderDurationFields()}

            <FormControlLabel
              value="multiple_day"
              control={<CustomRadio />}
              label={<Typography>Multiple Days</Typography>}
            />
            {formData.durationType === 'multiple_day' && renderDurationFields()}
          </RadioGroup>
        </div>
        <div className="total-leave-hours form-group">
          <p>This request will use {formattedHours}hrs</p>
        </div>
        <h5 className="inner-form-title">
          Leave types <span style={{ color: 'red' }}>*</span>
        </h5>
        <div className="form-group">
          <SearchableSelect
            name="leaveType"
            options={leaveTypeOptionsFiltered}
            value={safeLeaveTypeValue}
            onChange={(e) => {
              onChange?.('leaveType', e.target.value);
            }}
            error={!!errors('leaveType')}
            placeholder="Select leave type"
            isLoading={leaveTypes.length === 0}
            disabled={leaveTypes.length === 0}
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
        </div>
        <h5 className="inner-form-title">Review leave hours</h5>

        <div className="form-group leave-table-animate">
          {leaveReviewData.length > 0 ? (
            <>
              <ReviewHoursTable
                areas={areas}
                dateEntries={leaveReviewData}
                onChange={setLeaveReviewData}
                durationType={formData.durationType}
                highlightedRows={errorRowIndexes}
                isEditMode={isEditMode}
              />
            </>
          ) : (
            <Typography
              variant="body2"
              color="textSecondary"
              sx={{ ml: 1, mb: 2, pt: 2 }}
            >
              No leave review entries to display.
            </Typography>
          )}
        </div>
        <h5 className="inner-form-title">
          Reason for leave <span style={{ color: 'red' }}>*</span>
        </h5>
        <div className={`form-group ${errors('reason') ? 'has-error' : ''}`}>
          <TextareaAutosize
            minRows={3}
            className="custom-leave-textarea autosize-textarea"
            value={formData.reason}
            onChange={(e) => onChange?.('reason', e.target.value)}
            maxLength={FieldLimits.reasonForDeclining}
            placeholder="Enter Reason"
          />
          {errors('reason') && (
            <FormHelperText error sx={{ marginTop: '0px !important' }}>
              {errors('reason')}
            </FormHelperText>
          )}
        </div>
        <div className="form-group">
          <MultiFileUploaderCard
            savedFiles={formData?.uploadedFiles}
            maxFiles={5}
            onChange={handleButtonClick}
            onRemove={handleRemoveProfilePic}
            placeholder="Upload a new file"
          />
        </div>
      </div>
    );
  },
);

export default LeaveRequestFormPanel;
