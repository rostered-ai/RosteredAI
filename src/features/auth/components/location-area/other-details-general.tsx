'use client';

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

import classes from '../tenant-components/TenantRegistrationMain.module.css';

interface DaySchedule {
  day: string;
  timeRanges: { startTime: string; endTime: string }[];
}

export const LocationOtherDetails = () => {
  // --- Google Places Setup for address/autocomplete ---

  const [holidayRegion, setHolidayRegion] = useState('');
  const [holidayDate, setHolidayDate] = useState('');
  const [holidayStartTime, setHolidayStartTime] = useState('06:00');
  const [holidayEndTime, setHolidayEndTime] = useState('23:00');
  const [isAllDay, setIsAllDay] = useState(false);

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
    // Example: add logic to store multiple holiday dates
    alert('Add new holiday date logic here');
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

  return (
    <div className="form-container has-sticky-btn">
      <Box sx={{ maxWidth: 800 }}>
        <span className={classes.businessDetailsTitle}>
          Public holiday setup
        </span>

        <Box sx={{ marginBottom: 3, marginTop: 2 }}>
          <label
            className={classes.fontSubheaderorbutton}
            style={{ display: 'block', marginBottom: 4 }}
          >
            Holiday Regions{' '}
            <Tooltip title="Information about holiday regions" arrow>
              <span
                style={{
                  margin: '0px 0px 5px 5px',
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
            onChange={(e) => setHolidayRegion(e.target.value as string)}
            renderValue={(selected) =>
              selected ? selected : 'Select holiday regions'
            }
            sx={{
              height: 48,
              borderRadius: 2,
              '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e0e0e0' },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: '#01ADEF',
              },
            }}
          >
            <MenuItem value="Australia">Australia</MenuItem>
            <MenuItem value="New South Wales">New South Wales</MenuItem>
            <MenuItem value="Victoria">Victoria</MenuItem>
          </Select>
        </Box>

        <Grid container spacing={2} sx={{ marginBottom: 3 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <label
              className={classes.fontSubheaderorbutton}
              style={{ display: 'block', marginBottom: 4 }}
            >
              Select Date{' '}
              <Tooltip title="Select Date" arrow>
                <span
                  style={{
                    margin: '0px 0px 5px 5px',
                    display: 'inline-block',
                    verticalAlign: 'middle',
                  }}
                >
                  <img
                    src={IconTooltip || '/placeholder.svg'}
                    alt="info-button"
                    style={{ width: '16px', height: '16px' }}
                  />
                </span>
              </Tooltip>
            </label>
            <TextField
              fullWidth
              type="date"
              value={holidayDate}
              onChange={(e) => setHolidayDate(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  height: 48,
                  borderRadius: 2,
                },
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#e0e0e0',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#01ADEF',
                },
              }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <img
                        src={Timecelendericon || '/placeholder.svg'}
                        alt="calendar"
                      />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <label
              className={classes.fontSubheaderorbutton}
              style={{ display: 'block', marginBottom: 4 }}
            >
              Set Time{' '}
              <Tooltip title="Set Time" arrow>
                <span
                  style={{
                    margin: '0px 0px 5px 5px',
                    display: 'inline-block',
                    verticalAlign: 'middle',
                  }}
                >
                  <img
                    src={IconTooltip || '/placeholder.svg'}
                    alt="info-button"
                    style={{ width: '16px', height: '16px' }}
                  />
                </span>
              </Tooltip>
            </label>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                marginBottom: 1,
              }}
            >
              <TextField
                type="time"
                value={holidayStartTime}
                onChange={(e) => setHolidayStartTime(e.target.value)}
                sx={{
                  width: 180,
                  '& .MuiOutlinedInput-root': {
                    height: 48,
                    borderRadius: 2,
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#e0e0e0',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#01ADEF',
                  },
                }}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <img
                          src={Timecelendericon || '/placeholder.svg'}
                          alt="calendar"
                        />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                type="time"
                value={holidayEndTime}
                onChange={(e) => setHolidayEndTime(e.target.value)}
                sx={{
                  width: 180,
                  '& .MuiOutlinedInput-root': {
                    height: 48,
                    borderRadius: 2,
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#e0e0e0',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#01ADEF',
                  },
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
              <Box
                component="button"
                type="button"
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '8px',
                  border: '1px solid #f0f0f0',
                  backgroundColor: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <img src={deleteIcon || '/placeholder.svg'} alt="delete" />
              </Box>
            </Box>
            <FormControlLabel
              control={
                <Checkbox
                  checked={isAllDay}
                  onChange={(e) => setIsAllDay(e.target.checked)}
                  sx={{ '& .MuiSvgIcon-root': { fontSize: 20 } }}
                />
              }
              label="All day"
            />
          </Grid>
        </Grid>

        <Box
          sx={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}
        >
          <Button
            variant="outlined"
            onClick={handleAddHolidayDate}
            sx={{
              borderRadius: '8px',
              borderColor: '#01ADEF',
              color: '#01ADEF',
              textTransform: 'none',
              px: 2,
              py: 1,
            }}
          >
            + Add New Holiday Date
          </Button>
        </Box>

        <span
          className={classes.businessDetailsTitle}
          style={{ marginTop: 20 }}
        >
          Time settings
        </span>

        <Box sx={{ marginBottom: 3, marginTop: 2 }}>
          <label
            className={classes.fontSubheaderorbutton}
            style={{ display: 'block', marginBottom: 4 }}
          >
            Select Time Zone{' '}
            <Tooltip title="select time zone" arrow>
              <span
                style={{
                  margin: '0px 0px 5px 5px',
                  display: 'inline-block',
                  verticalAlign: 'middle',
                }}
              >
                <img
                  src={IconTooltip || '/placeholder.svg'}
                  alt="info-button"
                  style={{ width: '16px', height: '16px' }}
                />
              </span>
            </Tooltip>
          </label>
          <Select
            fullWidth
            displayEmpty
            value={timeZone}
            onChange={(e) => setTimeZone(e.target.value as string)}
            renderValue={(selected) =>
              selected ? selected : 'Select Time Zone'
            }
            sx={{
              height: 48,
              borderRadius: 2,
              '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e0e0e0' },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: '#01ADEF',
              },
            }}
          >
            <MenuItem value="Australia/Sydney">Australia/Sydney</MenuItem>
            <MenuItem value="Australia/Melbourne">Australia/Melbourne</MenuItem>
            <MenuItem value="Australia/Perth">Australia/Perth</MenuItem>
          </Select>
        </Box>

        {hasSplitHours && (
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <span className={classes.businessDetailsTitle}>
              Business Hours
              <Tooltip title="Information about business hours" arrow>
                <span
                  style={{
                    margin: '0px 0px 5px 5px',
                    display: 'inline-block',
                    verticalAlign: 'middle',
                  }}
                >
                  <img
                    src={IconTooltip || '/placeholder.svg'}
                    alt="info-button"
                    style={{ width: '16px', height: '16px' }}
                  />
                </span>
              </Tooltip>
            </span>
          </Box>
        )}
        {weekDays.map((day, dayIndex) => (
          <Box key={day.day} sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              {/* Day Label */}
              <Box sx={{ width: 100, mr: 2 }}>
                <span className={classes.fontSubheaderorbutton}>{day.day}</span>
              </Box>
              {/* Time Fields */}
              <Box sx={{ flex: 1 }}>
                <label
                  className={classes.fontSubheaderorbutton}
                  style={{ display: 'block', marginBottom: 4 }}
                >
                  Set Time{' '}
                  <Tooltip title="Set Time" arrow>
                    <span
                      style={{
                        margin: '0px 0px 5px 5px',
                        display: 'inline-block',
                        verticalAlign: 'middle',
                      }}
                    >
                      <img
                        src={IconTooltip || '/placeholder.svg'}
                        alt="info-button"
                        style={{ width: '16px', height: '16px' }}
                      />
                    </span>
                  </Tooltip>
                </label>
                {day.timeRanges.map((timeRange, rangeIndex) => (
                  <Box
                    key={`${day.day}-range-${rangeIndex}`}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      mb: rangeIndex < day.timeRanges.length - 1 ? 2 : 0,
                    }}
                  >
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
                      sx={{
                        width: 180,
                        '& .MuiOutlinedInput-root': {
                          height: 48,
                          borderRadius: 2,
                        },
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#e0e0e0',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#01ADEF',
                        },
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
                      sx={{
                        width: 180,
                        '& .MuiOutlinedInput-root': {
                          height: 48,
                          borderRadius: 2,
                        },
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#e0e0e0',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#01ADEF',
                        },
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
                    <Box
                      component="button"
                      type="button"
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '8px',
                        border: '1px solid #f0f0f0',
                        backgroundColor: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                      onClick={() =>
                        handleRemoveTimeRange(dayIndex, rangeIndex)
                      }
                    >
                      <img
                        src={deleteIcon || '/placeholder.svg'}
                        alt="delete"
                      />
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>

            {/* Split button - only show when hasSplitHours is true */}
            {hasSplitHours && (
              <Box
                sx={{ display: 'flex', justifyContent: 'center', mt: 1, mb: 2 }}
              >
                <Button
                  variant="outlined"
                  onClick={() => handleAddTimeRange(dayIndex)}
                  sx={{
                    borderRadius: '8px',
                    borderColor: '#01ADEF',
                    color: '#01ADEF',
                    textTransform: 'none',
                    px: 2,
                    py: 0.5,
                    fontSize: '14px',
                  }}
                >
                  + Split
                </Button>
              </Box>
            )}
          </Box>
        ))}
      </Box>
      <FormControlLabel
        control={
          <Checkbox
            checked={hasSplitHours}
            onChange={(e) => setHasSplitHours(e.target.checked)}
            sx={{
              '& .MuiSvgIcon-root': { fontSize: 20 },
              color: '#01ADEF',
            }}
          />
        }
        label="This location has split business hours"
        sx={{ mt: 2 }}
      />
      <div className="btn-column device-sticky-btn">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
            <div className="btn-container btn-gap flex">
              <button className="btn btn-primary" onClick={handleSubmit}>
                Create Location
              </button>
            </div>
          </Grid>
        </Grid>
      </div>
    </div>
  );
};
