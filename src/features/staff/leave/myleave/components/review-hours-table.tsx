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
import { calculateTotalHours } from '../utils/validateLeaveForm';

import { DurationType } from './LeaveRequestFormPanel';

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
}

interface ReviewHoursTableProps {
  areas: Area[];
  dateEntries: DateEntry[];
  onChange: (newDateEntries: DateEntry[]) => void;
  durationType: DurationType;
  highlightedRows?: number[];
}

const ReviewHoursTable: React.FC<ReviewHoursTableProps> = ({
  areas,
  dateEntries,
  onChange,
  durationType,
  highlightedRows, // <-- add this line
}) => {
  const [isScrollable, setIsScrollable] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [applyGlobalArea, setApplyGlobalArea] = useState(false);
  const [selectedGlobalArea, setSelectedGlobalArea] = useState<any | null>(
    null,
  );

  useEffect(() => {
    if (
      !selectedGlobalArea &&
      dateEntries.length > 0 &&
      dateEntries[0].globalArea
    ) {
      setSelectedGlobalArea(dateEntries[0].globalArea);
    }
  }, [dateEntries, selectedGlobalArea]);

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
        <Box
          key={entry.date}
          style={style}
          display="grid"
          gridTemplateColumns="120px 350px 230px 50px"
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
          <Typography fontWeight={600} fontSize={14} color="#222">
            {dayjs(entry.date).format("ddd D MMM 'YY")}
          </Typography>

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
                  slotProps={{
                    textField: {
                      error: !!isErrorRow,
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
                <TimePicker
                  value={dayjs(entry.endTime, 'HH:mm')}
                  onChange={(date) => {
                    const newTime = date ? date.format('HH:mm') : '';
                    handleInputChange(index, 'endTime', newTime);
                  }}
                  slotProps={{
                    textField: {
                      error: !!isErrorRow,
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

                // Update both area and areaData in one go
                const updated = [...dateEntries];
                updated[index] = {
                  ...updated[index],
                  area: area.value,
                  areaData: selectedArea,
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
      );
    },
  );

  return (
    <>
      <Box mb={2}>
        <Box
          display="flex"
          alignItems="center"
          sx={{ cursor: 'pointer' }}
          gap={1}
          mb={1}
        >
          <Typography
            fontWeight={400}
            fontSize="14px"
            lineHeight={'100%'}
            color="#222"
            fontFamily={'DM sans'}
            mb={0.5}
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
          </Typography>

          {!applyGlobalArea ? (
            <img
              src={reviewHoursRightIcon}
              alt="search"
              style={{
                width: '14px',
                height: '14px',
                marginBottom: '3px',
              }}
              onClick={() => {
                setApplyGlobalArea((prev) => {
                  const newState = !prev;
                  if (!newState) {
                    // setSelectedGlobalArea(null); // Reset if disabling
                  }
                  return newState;
                });
              }}
            />
          ) : (
            <img
              src={ReviewHoursDownArrow}
              alt="search"
              style={{
                width: '20px',
                height: '20px',
                marginBottom: '2px',
              }}
              onClick={() => {
                setApplyGlobalArea((prev) => {
                  const newState = !prev;
                  if (!newState) {
                    // setSelectedGlobalArea(null); // Reset if disabling
                  }
                  return newState;
                });
              }}
            />
          )}
        </Box>

        {applyGlobalArea && (
          <Box>
            <Typography
              variant="body2"
              fontWeight={400}
              fontSize="14px"
              lineHeight={'100%'}
              color="#222"
              fontFamily={'DM sans'}
              mb={1}
              mt={2}
            >
              Select a area to apply to all days of this leave request
            </Typography>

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
          </Box>
        )}
      </Box>
      <div className="review-leave-hours">
        <Box
          sx={{
            border: '1px solid #e0e0e0',
            borderRadius: '12px',
            // overflow: 'scroll',
            // overflow: 'hidden',

            backgroundColor: '#fff',
            width: '100%',
            display: 'grid',
          }}
          // className="scrollbar-hide"
        >
          {/* Header */}
          <Box
            position="sticky"
            top={0}
            zIndex={2}
            display="grid"
            className="review-leave-hours-grid"
            gridTemplateColumns="140px 365px 200px 50px"
            bgcolor="#F2F2F2"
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
