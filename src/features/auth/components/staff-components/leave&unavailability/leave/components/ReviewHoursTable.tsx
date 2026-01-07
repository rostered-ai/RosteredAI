import {
  TextField,
  Select,
  MenuItem,
  FormControl,
  Typography,
  InputAdornment,
  Box,
  Autocomplete,
} from '@mui/material';
import { TimePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import React, { useEffect, useRef, useState } from 'react';
import { FixedSizeList as List } from 'react-window';

import ReviewHoursDownArrow from '@/assets/ReviewHoursDownArrow.svg';
import reviewHoursRightIcon from '@/assets/reviewHoursRightIcon.svg';
import SearchIcon from '@/assets/SearchTagIcon.svg';
import AreaSearch from '@/components/ui/StateSelectWithSearch/AreaSearch';
import SingleAreaSelector from '@/components/ui/StateSelectWithSearch/SingleAreaSelector';

import FilterCaret from '../../../../../../assets/FilterCaret.svg';

import { DurationType } from './LeaveRequestFormPanel';
import { calculateTotalHours } from '@/features/auth/components/time-attendance/leave-request/utils/validateLeaveForm';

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

export interface Area {
  tenantAreaId: string;
  areaName: string;
  locationName: string;
  areaColor: string;
  tenantLocationId: string;
}

export interface DateEntry {
  date: string;
  inputType: 'hours' | 'time';
  hours?: number | 0.0;
  startTime: string;
  endTime: string;
  area: any;
  areaData?: any;
  globalArea?: any;
  manuallyEditedHours?: boolean;
  lastEditedBy?: 'time' | 'hours' | 'area';
  tblLeaveRequestBreakdownId?: any;
}

interface ReviewHoursTableProps {
  areas: Area[];
  dateEntries: DateEntry[];
  onChange: (newDateEntries: DateEntry[]) => void;
  durationType: DurationType;
  highlightedRows?: number[];
  isEditMode?: boolean;
}

const ReviewHoursTable: React.FC<ReviewHoursTableProps> = ({
  areas,
  dateEntries,
  onChange,
  durationType,
  highlightedRows,
  isEditMode,
}) => {
  const [isScrollable, setIsScrollable] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [applyGlobalArea, setApplyGlobalArea] = useState(false);
  const [selectedGlobalArea, setSelectedGlobalArea] = useState<any | null>(
    null,
  );
  console.log(dateEntries, 'dateEntries');
  useEffect(() => {
    if (
      !selectedGlobalArea &&
      dateEntries.length > 0 &&
      dateEntries[0].globalArea
    ) {
      setSelectedGlobalArea(dateEntries[0].globalArea);
    }
    if (isEditMode && dateEntries.length > 0) {
      setSelectedGlobalArea(dateEntries[0].areaData);
    }
  }, [dateEntries, selectedGlobalArea, isEditMode]);

  useEffect(() => {
    if (containerRef.current) {
      const el = containerRef.current;
      setIsScrollable(el.scrollHeight > el.clientHeight);
    }
  }, [dateEntries]);

  useEffect(() => {
    if (selectedGlobalArea?.tenantAreaId) {
      setApplyGlobalArea(true);
    }
  }, [selectedGlobalArea]);

  const handleInputChange = (
    index: number,
    field: keyof DateEntry,
    value: any,
  ) => {
    const updated = [...dateEntries];
    const current = { ...updated[index] };

    if (field === 'startTime' || field === 'endTime') {
      const newEntry = {
        ...current,
        [field]: value,
        lastEditedBy: 'time' as const, // 🟢 Priority: time
      };

      // If both times are present → update hours
      if (newEntry.startTime && newEntry.endTime) {
        const start = dayjs(`1970-01-01T${newEntry.startTime}`);
        const end = dayjs(`1970-01-01T${newEntry.endTime}`);
        const diffInHours = end.diff(start, 'minute') / 60;

        const formattedDiff = Number(diffInHours.toFixed(2));
        if (
          diffInHours >= 0 &&
          diffInHours <= 24 &&
          formattedDiff !== current.hours
        ) {
          newEntry.hours = formattedDiff;
        }
      }

      updated[index] = newEntry;
    } else if (field === 'hours') {
      updated[index] = {
        ...current,
        hours: value,
        lastEditedBy: 'hours' as const, // 🟡 If user types manually
      };
    } else if (field === 'inputType' && value === 'time') {
      // Optional: if switching back to time input, we enforce time as priority
      updated[index] = {
        ...current,
        inputType: value,
        lastEditedBy: 'time',
      };

      // Recalculate hours if both time values are present
      if (current.startTime && current.endTime) {
        const start = dayjs(`1970-01-01T${current.startTime}`);
        const end = dayjs(`1970-01-01T${current.endTime}`);
        updated[index].hours = end.diff(start, 'minute') / 60;
      }
    } else {
      updated[index] = {
        ...current,
        [field]: value,
      };
    }

    onChange(updated);
  };

  const toggleInputType = (index: number) => {
    const updated = [...dateEntries];
    updated[index].inputType =
      updated[index].inputType === 'hours' ? 'time' : 'hours';
    onChange(updated);
  };

  const formattedHours = calculateTotalHours(dateEntries);

  const applyAreaToAll = (area: Area | null) => {
    const updated = dateEntries.map((entry) => ({
      ...entry,
      globalArea: area,
    }));
    onChange(updated);
  };

  const Row = React.memo(
    ({
      index,
      style,
      data,
    }: {
      index: number;
      style: React.CSSProperties;
      data: {
        dateEntries: DateEntry[];
        areas: Area[];
        onChange: (entries: DateEntry[]) => void;
        toggleInputType: (index: number) => void;
        highlightedRows?: number[];
      };
    }) => {
      const { dateEntries, areas, onChange, toggleInputType, highlightedRows } =
        data;
      const entry = dateEntries[index];
      const isErrorRow = highlightedRows?.includes(index); // Check if row has error

      const [localHours, setLocalHours] = useState(entry.hours ?? '');

      useEffect(() => {
        if (entry?.hours !== undefined && entry?.hours !== null) {
          const rounded = Number(entry.hours);
          // Only update if it's actually different from current display
          if (localHours !== String(rounded)) {
            setLocalHours(String(rounded)); // No .toFixed(2) here
          }
        } else {
          setLocalHours('');
        }
      }, [entry.hours]);

      return (
        <div>
          <Box
            key={entry.date}
            style={style}
            display="grid"
            gridTemplateColumns="120px 340px 227px 50px"
            alignItems="center"
            className="review-leave-hours-grid"
            px={2}
            py={1.5}
            columnGap={2}
            rowGap={1}
            sx={{
              borderBottom: '1px solid #f0f0f0',
              width: '100%',
            }}
          >
            {/* Date */}
            <p style={{ fontWeight: '600' }}>
              {dayjs(entry.date).format("ddd D MMM 'YY")}
            </p>

            {/* Duration */}
            {entry.inputType === 'hours' ? (
              <TextField
                type="number"
                value={localHours}
                onChange={(e) => {
                  const raw = e.target.value;
                  const isValid = /^(\d{0,2})(\.\d{0,2})?$/.test(raw);
                  if (raw === '' || (isValid && parseFloat(raw) <= 24)) {
                    setLocalHours(raw); // Update local input only
                  }
                }}
                // error={!!isErrorRow}
                onBlur={() => {
                  const raw = entry.hours;
                  const val = parseFloat(String(localHours));

                  if (!isNaN(val) && val >= 0 && val <= 24) {
                    handleInputChange(index, 'hours', Number(val.toFixed(2))); // Format only on blur
                  } else {
                    handleInputChange(index, 'hours', '');
                  }
                }}
                size="small"
                fullWidth
                color="info"
                inputProps={{
                  inputMode: 'decimal',
                  pattern: '\\d*(\\.\\d{0,2})?',
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Typography
                        sx={{
                          color: '#01ADEF',
                          userSelect: 'none',
                          fontWeight: '400',
                          fontFamily: 'DM Sans',
                          fontSize: '14px',
                          lineHeight: '100%',
                        }}
                      >
                        hrs
                      </Typography>
                    </InputAdornment>
                  ),
                }}
              />
            ) : (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Box display="flex" gap={1}>
                  <TimePicker
                    value={dayjs(entry.startTime, 'HH:mm')}
                    onChange={(date) => {
                      const newTime = date ? date.format('HH:mm') : '';
                      handleInputChange(index, 'startTime', newTime);
                    }}
                    className="input-time"
                    slots={{ openPickerIcon: ClockIcon }}
                    slotProps={{
                      textField: {
                        error: !!isErrorRow,
                      },
                    }}
                  />
                  <TimePicker
                    value={dayjs(entry.endTime, 'HH:mm')}
                    onChange={(date) => {
                      const newTime = date ? date.format('HH:mm') : '';
                      handleInputChange(index, 'endTime', newTime);
                    }}
                    className="input-time"
                    slots={{ openPickerIcon: ClockIcon }}
                    slotProps={{
                      textField: {
                        error: !!isErrorRow,
                      },
                    }}
                  />
                </Box>
              </LocalizationProvider>
            )}

            {/* Area Select */}
            <FormControl fullWidth size="small">
              <SingleAreaSelector
                allArea={areas.map((area: any) => ({
                  ...area,
                }))}
                value={entry.area}
                onChange={(area: any) => {
                  const selectedArea = areas.find(
                    (a) => a.tenantAreaId === area.value,
                  );

                  const updated = [...dateEntries];
                  updated[index] = {
                    ...updated[index],
                    area: area.value,
                    areaData: selectedArea,
                    globalArea: updated[index].globalArea || selectedArea,
                  };
                  onChange(updated);
                }}
              />
            </FormControl>

            {/* Toggle */}
            {durationType !== 'part_day' && (
              <Typography
                onClick={() => toggleInputType(index)}
                sx={{
                  color: '#01ADEF',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                {entry.inputType === 'hours' ? 'Times' : 'Hours'}
              </Typography>
            )}
          </Box>
        </div>
      );
    },
  );

  return (
    <>
      <Box mb={2}>
        <div className="inline-flex cursor-pointer items-center">
          <p
            className="form-label"
            style={{ margin: '0 15px 0 0', lineHeight: '1.5' }}
            onClick={() => {
              setApplyGlobalArea((prev) => {
                const newState = !prev;
                if (!newState) {
                  // setSelectedGlobalArea(null); // Reset if disabling
                }
                return newState;
              });
            }}
          >
            Assign a single area
          </p>

          {!applyGlobalArea ? (
            <button
              onClick={() => {
                setApplyGlobalArea((prev) => {
                  const newState = !prev;
                  if (!newState) {
                    // setSelectedGlobalArea(null); // Reset if disabling
                  }
                  return newState;
                });
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4.48502 13.7721L3.38757 12.6723L9.0568 6.99997L3.38757 1.3276L4.48813 0.2279L10.1542 5.90019C10.4459 6.1919 10.6097 6.58749 10.6097 6.99997C10.6097 7.41245 10.4459 7.80804 10.1542 8.09975L4.48502 13.7721Z"
                  fill="#01ADEF"
                />
              </svg>
            </button>
          ) : (
            <button
              onClick={() => {
                setApplyGlobalArea((prev) => {
                  const newState = !prev;
                  if (!newState) {
                    // setSelectedGlobalArea(null); // Reset if disabling
                  }
                  return newState;
                });
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M0.227918 4.48502L1.3277 3.38757L7.00003 9.0568L12.6724 3.38757L13.7721 4.48813L8.09981 10.1542C7.8081 10.4459 7.41251 10.6097 7.00003 10.6097C6.58755 10.6097 6.19196 10.4459 5.90025 10.1542L0.227918 4.48502Z"
                  fill="#01ADEF"
                />
              </svg>
            </button>
          )}
        </div>

        {applyGlobalArea && (
          <div className="search-leave-area">
            <label className="form-label">
              Select a area to apply to all days of this leave request
            </label>

            <AreaSearch
              areas={areas}
              selectedGlobalArea={selectedGlobalArea}
              setSelectedGlobalArea={setSelectedGlobalArea}
              applyAreaToAll={applyAreaToAll}
            />
            {/* 
            <Autocomplete
              value={selectedGlobalArea}
              onChange={(event, newValue) => {
                setSelectedGlobalArea(newValue);

                applyAreaToAll(newValue); // Overwrite all date rows
              }}
              options={areas}
              getOptionLabel={(option) => option.areaName}
              isOptionEqualToValue={(option, value) =>
                option.tenantAreaId === value.tenantAreaId
              }
              sx={{ width: '50%', backgroundColor: '#fff' }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Search for an area or location"
                  variant="outlined"
                  fullWidth
                  size="small"
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {params.InputProps.endAdornment}
                        <img
                          src={SearchIcon}
                          alt="search"
                          style={{
                            width: '20px',
                            height: '20px',
                            // marginRight: '8px',
                          }}
                        />
                      </>
                    ),
                  }}
                />
              )}
            /> */}
          </div>
        )}
      </Box>
      <div className="review-leave-hours">
        <Box
          sx={{
            border: '1px solid #e0e0e0',
            borderRadius: '12px',
            overflow: 'hidden',
            backgroundColor: '#fff',
            width: '100%',
            display: 'grid',
          }}
        >
          {/* Header */}
          <Box
            position="sticky"
            top={0}
            zIndex={2}
            display="grid"
            gridTemplateColumns="120px 340px 227px 50px"
            bgcolor="#F2F2F2"
            className="review-leave-hours-grid"
            px={2}
            py={1.5}
            columnGap={2}
            rowGap={1}
            sx={{
              borderBottom: '1px solid #ddd',
            }}
          >
            {['Date', 'Duration', 'Area', ''].map((label) => (
              <Typography
                key={label}
                fontWeight={600}
                color="#222"
                fontFamily="DM Sans"
                fontSize="14px"
                lineHeight="100%"
              >
                {label}
              </Typography>
            ))}
          </Box>
          <Box
            sx={{
              height: Math.min(dateEntries.length * 90, 250), // match visible height
              overflowY: 'auto',
              display: 'inline-block',
              width: '100%',
            }}
          >
            {/* Virtualized List */}
            <List
              height={Math.min(dateEntries.length * 90, 250)} // match visible height
              itemCount={dateEntries.length}
              itemSize={90}
              width="100%"
              itemData={{
                dateEntries,
                areas,
                onChange,
                toggleInputType,
                highlightedRows,
              }}
            >
              {Row}
            </List>
          </Box>
          {/* Sticky Footer */}
          <Box
            position="sticky"
            bottom={0}
            px={2}
            py={1.5}
            zIndex={1}
            bgcolor="#F2F2F2"
            borderTop="1px solid #ddd"
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography
              fontWeight="600"
              fontSize="14px"
              sx={{
                color: '#222',
                fontFamily: 'DM Sans',
                fontSize: '14px',
                lineHeight: '100%',
              }}
            >
              Original leave entitlement: {formattedHours} hrs
            </Typography>
            <Typography
              fontWeight="600"
              fontSize="14px"
              sx={{
                color: '#222',
                fontFamily: 'DM Sans',
                fontSize: '14px',
                lineHeight: '100%',
              }}
            >
              Payable: {formattedHours} hrs
            </Typography>
          </Box>
        </Box>
      </div>
    </>
  );
};

export default ReviewHoursTable;
