import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Grid2 as Grid,
  InputAdornment,
  MenuItem,
  Select,
  TextField,
  Tooltip,
} from '@mui/material';
import { useState } from 'react';

// Example icon imports

import deleteIcon from '@/assets/deleteIcon.svg';
import IconTooltip from '@/assets/IconTooltip.svg';
import Timecelendericon from '@/assets/Timecelendericon.svg';
import DateIcon from '@/assets/DateIcon.svg';
import downArrow from '@/assets/FilterCaret.svg';

const ArrowDropDownIcon = () => (
  <span className="MuiSelect-icon">
    <img src={downArrow} alt="caret"></img>
  </span>
);

import classes from '../../tenant-components/TenantRegistrationMain.module.css';

interface DaySchedule {
  day: string;
  timeRanges: { startTime: string; endTime: string }[];
}
interface HolidaySchedule {
  date: string;
  startTime: string;
  endTime: string;
}

export const EditLocationOtherDetails = () => {
  // --- Google Places Setup for address/autocomplete ---

  const [holidayRegion, setHolidayRegion] = useState('');
  const [holidayDate, setHolidayDate] = useState('');
  const [holidayStartTime, setHolidayStartTime] = useState('06:00');
  const [holidayEndTime, setHolidayEndTime] = useState('23:00');
  const [selectedHolidays, setSelectedHolidays] = useState<{
    [key: number]: boolean;
  }>({});
  const [isAllDay, setIsAllDay] = useState(false);
  const [holidays, setHolidays] = useState<HolidaySchedule[]>([
    { date: '', startTime: '', endTime: '' },
  ]);

  const [timeZone, setTimeZone] = useState('');
  const [weekDays, setWeekDays] = useState<DaySchedule[]>([
    { day: 'Sunday', timeRanges: [{ startTime: '06:00', endTime: '23:00' }] },
    { day: 'Monday', timeRanges: [{ startTime: '06:00', endTime: '23:00' }] },
    { day: 'Tuesday', timeRanges: [{ startTime: '06:00', endTime: '23:00' }] },
    {
      day: 'Wednesday',
      timeRanges: [{ startTime: '06:00', endTime: '23:00' }],
    },
    { day: 'Thursday', timeRanges: [{ startTime: '06:00', endTime: '23:00' }] },
    { day: 'Friday', timeRanges: [{ startTime: '06:00', endTime: '23:00' }] },
    { day: 'Saturday', timeRanges: [{ startTime: '06:00', endTime: '23:00' }] },
  ]);
  const [hasSplitHours, setHasSplitHours] = useState(false);

  const handleSubmit = () => {
    const combinedData = {
      holidayRegion,
      holidayDate,
      holidayStartTime,
      holidayEndTime,
      isAllDay,
      timeZone,
      weekDays,
      hasSplitHours,
    };
    console.log('Form submission:', combinedData);
  };

  const handleWeekDayChange = (
    dayIndex: number,
    rangeIndex: number,
    field: 'startTime' | 'endTime',
    value: string,
  ) => {
    const updated = [...weekDays];
    updated[dayIndex].timeRanges[rangeIndex][field] = value;
    setWeekDays(updated);
  };

  const handleAddHolidayDate = () => {
    setHolidays([
      ...holidays,
      { date: '', startTime: '06:00', endTime: '23:00' },
    ]);
  };

  const handleAddTimeRange = (dayIndex: number) => {
    const updated = [...weekDays];
    updated[dayIndex].timeRanges.push({ startTime: '06:00', endTime: '23:00' });
    setWeekDays(updated);
  };

  const handleRemoveTimeRange = (dayIndex: number, rangeIndex: number) => {
    const updated = [...weekDays];
    if (updated[dayIndex].timeRanges.length > 1) {
      updated[dayIndex].timeRanges.splice(rangeIndex, 1);
      setWeekDays(updated);
    }
  };
  const handleHolidayCheckboxChange = (index: number) => {
    setSelectedHolidays((prev) => ({
      ...prev,
      [index]: !prev[index], // Toggle only the clicked checkbox
    }));
  };
  return (
    <div className="form-container">
      <div className="inner-form-section">
        <h5 className="inner-form-title">Public Holiday Configuration</h5>
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <div className="form-group">
              <label className="form-label">
                Select Holiday Region <span style={{ color: 'red' }}>*</span>
                <Tooltip title="Information about holiday regions" arrow>
                  <span
                    style={{
                      margin: '0px 0px 0px 5px',
                      display: 'inline-block',
                      verticalAlign: 'middle',
                    }}
                  >
                    <img
                      src={IconTooltip || '/placeholder.svg'}
                      alt="info-button"
                      style={{ width: '14px', height: '14px' }}
                    />
                  </span>
                </Tooltip>
              </label>
              <Select
                fullWidth
                displayEmpty
                value={holidayRegion}
                IconComponent={ArrowDropDownIcon}
                onChange={(e) => setHolidayRegion(e.target.value as string)}
                renderValue={(selected) =>
                  selected ? selected : 'Select holiday regions'
                }
              >
                <MenuItem value="Australia">Australia</MenuItem>
                <MenuItem value="New South Wales">New South Wales</MenuItem>
                <MenuItem value="Victoria">Victoria</MenuItem>
              </Select>
            </div>
          </Grid>
        </Grid>
        {holidays.map((holiday, index) => (
          <>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
                <div className="form-group">
                  <label className="form-label">
                    Select Date <span style={{ color: 'red' }}>*</span>
                    <Tooltip title="Select Date" arrow>
                      <span
                        style={{
                          margin: '0px 0px 0 5px',
                          display: 'inline-block',
                          verticalAlign: 'middle',
                        }}
                      >
                        <img
                          src={IconTooltip || '/placeholder.svg'}
                          alt="info-button"
                        />
                      </span>
                    </Tooltip>
                  </label>
                  <TextField
                    fullWidth
                    type="text" // Changed to text to allow placeholder
                    value={holiday.date}
                    onChange={(e) => {
                      const updatedHolidays = [...holidays];
                      updatedHolidays[index].date = e.target.value;
                      setHolidays(updatedHolidays);
                    }}
                    placeholder="Select Date" // Custom placeholder here
                    onFocus={(e: any) => {
                      e.target.type = 'date'; // Change to date on focus
                    }}
                    onBlur={(e: any) => {
                      e.target.type = 'text'; // Change back to text on blur
                    }}
                    slotProps={{
                      input: {
                        placeholder: 'Holiday Date', // Added placeholder
                        endAdornment: (
                          <InputAdornment position="end">
                            <img
                              src={DateIcon || '/placeholder.svg'}
                              alt="calendar"
                            />
                          </InputAdornment>
                        ),
                      },
                    }}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img
                            src={Timecelendericon || '/placeholder.svg'}
                            alt="calendar"
                          />
                        </InputAdornment>
                      ),
                    }}
                  />
                </div>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
                <div
                  className={`grid-with-remove ${selectedHolidays[index] ? 'disabled' : ''}`}
                >
                  <Grid
                    container
                    rowSpacing={1}
                    columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                  >
                    <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                      <div className="form-group">
                        <label className="form-label">
                          Start Time <span style={{ color: 'red' }}>*</span>
                          <Tooltip title="Start Time" arrow>
                            <span
                              style={{
                                margin: '0px 0px 0 5px',
                                display: 'inline-block',
                                verticalAlign: 'middle',
                              }}
                            >
                              <img
                                src={IconTooltip || '/placeholder.svg'}
                                alt="info-button"
                              />
                            </span>
                          </Tooltip>
                        </label>
                        <TextField
                          type="time"
                          value={holiday.startTime}
                          disabled={!!selectedHolidays[index]}
                          onChange={(e) => {
                            const updatedHolidays = [...holidays];
                            updatedHolidays[index].startTime = e.target.value;
                            setHolidays(updatedHolidays);
                          }}
                          slotProps={{
                            input: {
                              endAdornment: (
                                <InputAdornment position="end">
                                  <img
                                    src={Timecelendericon || '/placeholder.svg'}
                                    alt="clock"
                                  />
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                      </div>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                      <div className="form-group">
                        <label className="form-label">
                          End Time <span style={{ color: 'red' }}>*</span>
                          <Tooltip title="End Time" arrow>
                            <span
                              style={{
                                margin: '0px 0px 0 5px',
                                display: 'inline-block',
                                verticalAlign: 'middle',
                              }}
                            >
                              <img
                                src={IconTooltip || '/placeholder.svg'}
                                alt="info-button"
                              />
                            </span>
                          </Tooltip>
                        </label>
                        <TextField
                          type="time"
                          value={holiday.endTime}
                          disabled={!!selectedHolidays[index]}
                          onChange={(e) => {
                            const updatedHolidays = [...holidays];
                            updatedHolidays[index].endTime = e.target.value;
                            setHolidays(updatedHolidays);
                          }}
                          slotProps={{
                            input: {
                              endAdornment: (
                                <InputAdornment position="end">
                                  <img
                                    src={Timecelendericon || '/placeholder.svg'}
                                    alt="clock"
                                  />
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                      </div>
                    </Grid>
                    <Grid
                      size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}
                      className="remove-btn-col"
                    >
                      <label className="form-label">&nbsp;</label>
                      <button
                        className="btn btn-outline-danger btn-small copy-btn"
                        onClick={() => {
                          const updatedHolidays = holidays.filter(
                            (_, i) => i !== index,
                          );
                          setHolidays(updatedHolidays);
                        }}
                        type="button"
                      >
                        <img
                          src={deleteIcon || '/placeholder.svg'}
                          alt="delete"
                        />
                        <span>Delete</span>
                      </button>
                    </Grid>
                  </Grid>
                </div>
                <div className="form-group form-check">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={!!selectedHolidays[index]}
                        onChange={() => handleHolidayCheckboxChange(index)}
                        sx={{ '& .MuiSvgIcon-root': { fontSize: 20 } }}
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
                      />
                    }
                    label="All-day holiday"
                  />
                </div>
              </Grid>
            </Grid>
          </>
        ))}
        <div className="form-group text-center">
          <button
            className="btn btn-outline-primary btn-small"
            onClick={handleAddHolidayDate}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M7.33594 7.33203V3.33203H8.66927V7.33203H12.6693V8.66536H8.66927V12.6654H7.33594V8.66536H3.33594V7.33203H7.33594Z" />
            </svg>
            <span>Add Another Holiday</span>
          </button>
        </div>
      </div>

      <div className="inner-form-section">
        <h5 className="inner-form-title">Location Operating Hours</h5>

        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 6 }}>
            <div className="form-group">
              <label className="form-label">
                Select Time Zone <span style={{ color: 'red' }}>*</span>
                <Tooltip title="select time zone" arrow>
                  <span
                    style={{
                      margin: '0px 0px 0 5px',
                      display: 'inline-block',
                      verticalAlign: 'middle',
                    }}
                  >
                    <img
                      src={IconTooltip || '/placeholder.svg'}
                      alt="info-button"
                    />
                  </span>
                </Tooltip>
              </label>
              <Select
                fullWidth
                displayEmpty
                value={timeZone}
                IconComponent={ArrowDropDownIcon}
                onChange={(e) => setTimeZone(e.target.value as string)}
                renderValue={(selected) =>
                  selected ? selected : 'Select Time Zone'
                }
              >
                <MenuItem value="Australia/Sydney">Australia/Sydney</MenuItem>
                <MenuItem value="Australia/Melbourne">
                  Australia/Melbourne
                </MenuItem>
                <MenuItem value="Australia/Perth">Australia/Perth</MenuItem>
              </Select>
            </div>
            {hasSplitHours && (
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <span className={classes.businessDetailsTitle}>
                  Business Hours
                  <Tooltip title="Information about business hours" arrow>
                    <span
                      style={{
                        margin: '0px 0px 0 5px',
                        display: 'inline-block',
                        verticalAlign: 'middle',
                      }}
                    >
                      <img
                        src={IconTooltip || '/placeholder.svg'}
                        alt="info-button"
                      />
                    </span>
                  </Tooltip>
                </span>
              </Box>
            )}
            {weekDays.map((day, dayIndex) => (
              <div key={day.day} className="day-time-container">
                <div className="day-time-group">
                  {/* Day Label */}
                  <label className="day-label">{day.day}</label>
                  {/* Time Fields */}
                  <div className="grid-remove-nospace">
                    {day.timeRanges.map((timeRange, rangeIndex) => (
                      <div
                        key={`${day.day}-container-${rangeIndex}`}
                        className={`grid-with-remove ${day.timeRanges.length > 1 && rangeIndex > 0 ? '' : 'no-btn'}`}
                      >
                        <Grid
                          key={`${day.day}-range-${rangeIndex}`}
                          container
                          rowSpacing={1}
                          columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                        >
                          <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}>
                            <div className="form-group">
                              <label className="form-label">
                                Start Time{' '}
                                <span style={{ color: 'red' }}>*</span>
                                <Tooltip title="Start Time" arrow>
                                  <span
                                    style={{
                                      margin: '0px 0px 0 5px',
                                      display: 'inline-block',
                                      verticalAlign: 'middle',
                                    }}
                                  >
                                    <img
                                      src={IconTooltip || '/placeholder.svg'}
                                      alt="info-button"
                                    />
                                  </span>
                                </Tooltip>
                              </label>
                              <TextField
                                type="time"
                                value={timeRange.startTime}
                                onChange={(e) =>
                                  handleWeekDayChange(
                                    dayIndex,
                                    rangeIndex,
                                    'startTime',
                                    e.target.value,
                                  )
                                }
                                slotProps={{
                                  input: {
                                    endAdornment: (
                                      <InputAdornment position="end">
                                        <img
                                          src={
                                            Timecelendericon ||
                                            '/placeholder.svg'
                                          }
                                          alt="clock"
                                        />
                                      </InputAdornment>
                                    ),
                                  },
                                }}
                              />
                            </div>
                          </Grid>
                          <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}>
                            <div className="form-group">
                              <label className="form-label">
                                End Time <span style={{ color: 'red' }}>*</span>
                                <Tooltip title=" End Time" arrow>
                                  <span
                                    style={{
                                      margin: '0px 0px 0px 5px',
                                      display: 'inline-block',
                                      verticalAlign: 'middle',
                                    }}
                                  >
                                    <img
                                      src={IconTooltip || '/placeholder.svg'}
                                      alt="info-button"
                                    />
                                  </span>
                                </Tooltip>
                              </label>
                              <TextField
                                type="time"
                                value={timeRange.endTime}
                                onChange={(e) =>
                                  handleWeekDayChange(
                                    dayIndex,
                                    rangeIndex,
                                    'endTime',
                                    e.target.value,
                                  )
                                }
                                slotProps={{
                                  input: {
                                    endAdornment: (
                                      <InputAdornment position="end">
                                        <img
                                          src={
                                            Timecelendericon ||
                                            '/placeholder.svg'
                                          }
                                          alt="clock"
                                        />
                                      </InputAdornment>
                                    ),
                                  },
                                }}
                              />
                            </div>
                          </Grid>

                          {day.timeRanges.length > 1 && rangeIndex > 0 && (
                            <Grid
                              size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}
                              className="remove-btn-col"
                            >
                              <label className="form-label">&nbsp;</label>
                              <button
                                className="btn btn-outline-danger btn-small copy-btn"
                                onClick={() =>
                                  handleRemoveTimeRange(dayIndex, rangeIndex)
                                }
                              >
                                <img
                                  src={deleteIcon || '/placeholder.svg'}
                                  alt="delete"
                                />
                                <span>Delete</span>
                              </button>
                            </Grid>
                          )}
                        </Grid>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Split button - only show when hasSplitHours is true */}
                {hasSplitHours && (
                  <div className="form-group split-btn-container">
                    <button
                      onClick={() => handleAddTimeRange(dayIndex)}
                      className="btn btn-outline-primary btn-small"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M7.33594 7.33203V3.33203H8.66927V7.33203H12.6693V8.66536H8.66927V12.6654H7.33594V8.66536H3.33594V7.33203H7.33594Z"></path>
                      </svg>
                      <span>Split</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
            <div className="form-check form-group">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={hasSplitHours}
                    onChange={(e) => setHasSplitHours(e.target.checked)}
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
                  />
                }
                label="This location has split business hours"
              />
            </div>
          </Grid>
        </Grid>
      </div>
    </div>
  );
};
