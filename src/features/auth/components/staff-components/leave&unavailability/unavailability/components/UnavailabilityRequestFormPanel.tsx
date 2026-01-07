import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react';
import { getUserAI } from '@/lib/auth';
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
  TextField,
} from '@mui/material';
import {
  DesktopDatePicker,
  DesktopTimePicker,
  LocalizationProvider,
} from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import FilterCaret from '@/assets/FilterCaret.svg';
import { styled } from '@mui/material/styles';
import MultiFileUploaderCard from '@/components/ui/logo-uploader/variants/MultiFileUploaderCard';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { FieldLimits } from '@/constants/fieldLimits';
import { Spinner } from '@/components/ui/spinner';
import { validateAllUnavailabilityFields } from '@/features/auth/components/time-attendance/unavailability-request/utils/validateUnavailabilityForm';
import { useStaff } from '../../../reuseablestores';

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

dayjs.extend(isSameOrBefore);

export type DurationType = 'full_day' | 'part_day' | 'multiple_day';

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
  repeatType?: 'no_repeat' | 'weekly';
  repeatDays?: string | string[]; // ['Sun', 'Mon', 'Tue', ...]
  isOngoing?: boolean; // For ongoing unavailability
}

interface UnavailabilityRequestFormProps {
  formData: FormFields;
  errors?: Record<string, string>;
  onChange: (field: string, value: any) => void;
  onSubmit?: () => void;
  handleButtonClick: any;
  handleRemoveProfilePic: any;
  submitting?: boolean;
  isEditMode?: boolean;
}

export type UnavailabilityRequestFormPanelHandle = {
  validateAndGetData: () => {
    valid: boolean;
    data?: FormFields;
    errors: Record<string, string>;
  };
};

const UnavailabilityRequestFormPanel = forwardRef<
  UnavailabilityRequestFormPanelHandle,
  UnavailabilityRequestFormProps
>(
  (
    {
      formData,
      onChange,
      errors: externalErrors,
      handleButtonClick,
      handleRemoveProfilePic,
      submitting,
      isEditMode = false,
    },
    ref,
  ) => {
    const id = getUserAI();
    const { staffDetails } = useStaff();

    const [loading, setLoading] = useState<boolean>(true);
    const [internalErrors, setInternalErrors] = useState<
      Record<string, string>
    >({});

    useImperativeHandle(ref, () => ({
      validateAndGetData: () => {
        const newErrors = validateAllUnavailabilityFields(formData);
        setInternalErrors(newErrors);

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
      };

      generateDateEntries();
    }, [
      formData.startDate,
      formData.endDate,
      formData.durationType,
      formData.partDayStart,
      formData.partDayEnd,
      formData.staffDailyHours,
    ]);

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

    return (
      <div className="inner-form-section">
        {!isEditMode && (
          <>
            <h5 className="inner-form-title">
              Who is this unavailability for?{' '}
              <span style={{ color: 'red' }}>*</span>
            </h5>
            <div className="form-group">
              <TextField
                fullWidth
                type="text"
                color="info"
                size="small"
                disabled={true}
                name="firstName"
                value={`${staffDetails?.firstName} ${staffDetails?.lastName}`}
              />
            </div>
          </>
        )}

        <h5 className="inner-form-title">
          When does this unavailability start?
        </h5>
        <div className="form-group">
          <label htmlFor="#middle-name" className="form-label">
            Start Date <span style={{ color: 'red' }}>*</span>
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
              }}
              // minDate={dayjs(today)}
            />
          </LocalizationProvider>
        </div>

        <h5 className="inner-form-title">Does this unavailability repeat?</h5>
        <div className="form-group">
          <RadioGroup
            value={formData.repeatType}
            onChange={(e) => onChange?.('repeatType', e.target.value)}
          >
            <FormControlLabel
              sx={{
                marginBottom: '3px',
              }}
              value="no_repeat"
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
                  No repeat
                </Typography>
              }
            />
            <FormControlLabel
              sx={{
                marginBottom: '3px',
              }}
              value="weekly"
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
                  Repeats weekly
                </Typography>
              }
            />

            {/* Show day selector only when 'weekly' is selected */}
            {formData.repeatType === 'weekly' && (
              <div className="radio-component">
                <p className="radio-component-title">Days to repeat</p>
                <span className="radio-component-subtitle">
                  You can select more than one
                </span>
                <div className="weekday-btn-group">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(
                    (day) => {
                      const validDays = [
                        'Mon',
                        'Tue',
                        'Wed',
                        'Thu',
                        'Fri',
                        'Sat',
                        'Sun',
                      ];
                      let current: string[] = [];
                      if (Array.isArray(formData.repeatDays)) {
                        current = formData.repeatDays.filter((d) =>
                          validDays.includes(d),
                        );
                      } else if (typeof formData.repeatDays === 'string') {
                        current = formData.repeatDays
                          .split(',')
                          .map((d) => d.trim())
                          .filter((d) => validDays.includes(d));
                      }
                      const selected = current.includes(day);
                      return (
                        <button
                          className={`weekday-btn btn btn-medium ${selected ? 'btn-primary selected' : 'btn-light-dark'}`}
                          key={day}
                          onClick={() => {
                            const newDays = selected
                              ? current.filter((d: string) => d !== day)
                              : [...current, day];
                            onChange?.('repeatDays', newDays);
                          }}
                        >
                          {day}
                        </button>
                      );
                    },
                  )}
                </div>
              </div>
            )}
          </RadioGroup>
          {errors('repeatDays') && formData.repeatType === 'weekly' && (
            <div className="radio-component" style={{ paddingTop: '0px' }}>
              <FormHelperText error={!!errors('repeatDays')} sx={{ mb: 1 }}>
                {errors('repeatDays')}
              </FormHelperText>
            </div>
          )}
        </div>

        <h5 className="inner-form-title">
          Is this unavailabilty for a full day or part day?
        </h5>
        <div className="form-group">
          <RadioGroup
            value={formData.durationType}
            onChange={(e) => onChange?.('durationType', e.target.value)}
          >
            <FormControlLabel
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
            <FormControlLabel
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

            {formData.durationType === 'part_day' && (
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
            )}
          </RadioGroup>
        </div>

        {formData.repeatType === 'weekly' ? (
          <>
            <h5>Does this unavailability have an end date?</h5>
            <div className="form-group">
              <RadioGroup
                value={formData.isOngoing ? 'ongoing' : 'end_date'}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === 'ongoing') {
                    onChange?.('isOngoing', true);
                    // onChange?.('endDate', null); // Clear end date
                  } else {
                    onChange?.('isOngoing', false);
                  }
                }}
              >
                <FormControlLabel
                  value="end_date"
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
                      Yes
                    </Typography>
                  }
                />
                {!formData.isOngoing && (
                  // <Grid
                  //   container
                  //   spacing={2}
                  //   className={`py-2 transition-toggle ${
                  //     formData.repeatType === 'weekly' &&
                  //     !formData.isOngoing
                  //       ? 'show'
                  //       : 'hide'
                  //   }`}
                  // >
                  <div className="radio-input-group">
                    <div className="form-container">
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <div className="form-group">
                          <label htmlFor="#end-date" className="form-label">
                            End Date <span style={{ color: 'red' }}>*</span>
                          </label>
                          <DesktopDatePicker
                            format="DD-MM-YYYY" // 👈 This controls display format
                            value={
                              formData.endDate ? dayjs(formData.endDate) : null
                            }
                            onChange={(date) => {
                              const newDate = date
                                ? date.format('YYYY-MM-DD')
                                : '';
                              onChange?.('endDate', newDate);
                            }}
                            slots={{ openPickerIcon: CalendarIcon }}
                            slotProps={{
                              textField: {
                                error: !!errors('endDate'),
                                helperText: errors('endDate'),
                              },
                            }}
                          />
                        </div>
                      </LocalizationProvider>
                    </div>
                  </div>
                )}
                <FormControlLabel
                  value="ongoing"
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
                      No (ongoing)
                    </Typography>
                  }
                />
              </RadioGroup>
            </div>
          </>
        ) : (
          // If not weekly repeat, just show end date
          <>
            <h5 className="inner-form-title">Unavailability end date</h5>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <div className="form-group">
                <label htmlFor="#end-date" className="form-label">
                  End Date <span style={{ color: 'red' }}>*</span>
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
                />
              </div>
            </LocalizationProvider>
          </>
        )}

        <h5 className="inner-form-title">
          Reason for unavailability <span style={{ color: 'red' }}>*</span>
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
            <FormHelperText
              sx={{ marginTop: '2px' }}
              error={!!errors('reason')}
            >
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

export default UnavailabilityRequestFormPanel;
