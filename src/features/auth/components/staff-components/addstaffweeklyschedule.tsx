import {
  MenuItem,
  Menu,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Box,
  Typography,
  IconButton,
  SelectChangeEvent,
  Paper,
  FormControlLabel,
  Checkbox,
  Grid,
  Divider,
} from '@mui/material';
import { isAxiosError } from 'axios';
import React, { useEffect, useState } from 'react';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import FilterCaret from '@/assets/FilterCaret.svg';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { Area } from '@/hooks/type';
import { getUserAI } from '@/lib/auth';
import { getData } from '@/services/apiservices';

import AddIcon from '../../../../assets/AddIcon.svg';
import DeleteIconStaff from '../../../../assets/deleteIcon.svg';
import UnderlinePencil from '../../../../assets/underlinePencil.svg';

// eslint-disable-next-line import/no-unresolved
import { useStaffEmployeeDetails } from './reuseablestores';
import { DateTimePicker, DesktopDateTimePicker } from '@mui/x-date-pickers';

interface AddStaffWeeklyScheduleProps {
  weeklyAvailability: string;
  effectiveDate: string;
  weekDays: any[]; // parent-controlled
  setWeekDays: React.Dispatch<React.SetStateAction<any[]>>;
}

export const AddStaffWeeklySchedule: React.FC<AddStaffWeeklyScheduleProps> = ({
  weeklyAvailability,
  effectiveDate,
  weekDays,
  setWeekDays,
}) => {
  // State for menu anchor and open row
  const id = getUserAI();
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [menuAnchorALEl, setMenuAnchorALEl] = useState<null | HTMLElement>(
    null,
  );

  const [menuRow, setMenuRow] = useState<{
    weekIdx: number;
    dayIdx: number;
  } | null>(null);
  const [openBreakPanel, setOpenBreakPanel] = useState<boolean>(false);
  const [allArea, setAllArea] = useState<Area[]>([]);
  const [weekclickId, setWeekClickId] = useState<number>(0);
  const [breakclickId, setBreakClickId] = useState<number>(0);
  useEffect(() => {
    if (id?.tenantId) {
      fetchAreaData(id?.tenantId);
    }
  }, []);

  const fetchAreaData = async (tenantId: any): Promise<Area[]> => {
    try {
      const response = await getData<Area[]>(
        'tenant',
        `/api/Tenant/V2/get-area?TenantID=${tenantId}`,
      );
      const areas = response || [];
      setAllArea(areas);
      return areas;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.status === 404) {
        setAllArea([]);
        return [];
      }
      setAllArea([]);
      return [];
    }
  };

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLButtonElement>,
    weekIdx: number,
    dayIdx: number,
  ) => {
    setMenuAnchorEl(event.currentTarget);
    setMenuRow({ weekIdx, dayIdx });
  };
  const handleAlternateMenuOpen = (
    event: React.MouseEvent<HTMLButtonElement>,
    weekIdx: number,
    dayIdx: number,
  ) => {
    setMenuAnchorALEl(event.currentTarget);
    setMenuRow({ weekIdx, dayIdx });
  };

  const handleMenuClose = (
    action: any,
    weekIndex?: any,
    dayIndex?: any,
    alternate?: boolean,
  ) => {
    setMenuAnchorALEl(null);
    setMenuAnchorEl(null);
    setMenuRow(null);
    console.log(alternate, 'alternate funn');
    if (!action) return;

    switch (action) {
      case 'shift': {
        // Handle shift logic
        break;
      }

      case 'rosteredDayOff': {
        // Handle rostered day off logic
        break;
      }

      case 'copyToWeekdays': {
        const updatedWeekdays = copyDayData(
          weekDays,
          weekIndex,
          dayIndex,
          'weekdays',
          alternate,
        );
        setWeekDays(updatedWeekdays);
        break;
      }

      case 'copyToWeekend': {
        const updatedWeekend = copyDayData(
          weekDays,
          weekIndex,
          dayIndex,
          'weekend',
          alternate,
        );
        setWeekDays(updatedWeekend);
        break;
      }

      case 'copyToFullWeek': {
        const updatedFullWeek = copyDayData(
          weekDays,
          weekIndex,
          dayIndex,
          'fullweek',
          alternate,
        );
        setWeekDays(updatedFullWeek);
        break;
      }

      default: {
        break;
      }
    }
  };
  const currentDate = new Date();
  const formatDate = (date: Date) => {
    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };
  // const [weekDays, setWeekDays] = useState([
  //   {
  //     week: [
  //       {
  //         day: 'Monday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //       {
  //         day: 'Tuesday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //       {
  //         day: 'Wednesday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //       {
  //         day: 'Thursday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //       {
  //         day: 'Friday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //       {
  //         day: 'Saturday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //       {
  //         day: 'Sunday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //     ],
  //     alternateweek: [
  //       {
  //         day: 'Monday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //       {
  //         day: 'Tuesday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //       {
  //         day: 'Wednesday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //       {
  //         day: 'Thursday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //       {
  //         day: 'Friday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //       {
  //         day: 'Saturday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //       {
  //         day: 'Sunday',
  //         hours: { start: '', finish: '' },
  //         hoursPerWeek: 0,
  //         breaks: 0,
  //         breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
  //         area: '',
  //       },
  //     ],
  //   },
  // ]);

  useStaffEmployeeDetails();
  // const { id } = getUserAI();
  const handleAddNewWeek = () => {
    // const array = [...weekDays];
    // const index = array.indexOf(weekIndex);
    // if (index !== -1) {
    //   array.splice(index + 1, 0, {
    //     day: '',
    //     hours: { start: '', finish: '' },
    //     hoursPerWeek: 0,
    //     breaks: '',
    //     area: '',
    //   });
    // }
    // setWeekDays(array);
  };

  // const handleSubmit = () => {
  //   (async () => {
  //     try {
  //       const resposne: any = await postData(
  //         `${API_BASE_URL}/staff-contract-hour`,
  //         {
  //           tblStaffId: EmployeeDetails.TblStaffId,
  //           availableLocationName: 'string',
  //           availableLocationPostCode: 'string',
  //           availableOnLeave: true,
  //           availableOnLeaveTypeId: 0,
  //           createdBy: id,
  //           modifiedBy: id,
  //           status: 2147483647,
  //           availabilityDetails: [
  //             {
  //               fromDate: '2025-01-26T14:50:57.180Z',
  //               toDate: '2025-01-26T14:50:57.180Z',
  //               monFrom: 'stri',
  //               monTo: 'stri',
  //               tueFrom: 'stri',
  //               tueTo: 'stri',
  //               wedFrom: 'stri',
  //               wedTo: 'stri',
  //               thuFrom: 'stri',
  //               thuTo: 'stri',
  //               friFrom: 'stri',
  //               friTo: 'stri',
  //               satFrom: 'stri',
  //               satTo: 'stri',
  //               sunFrom: 'stri',
  //               sunTo: 'stri',
  //               totalHours: 0,
  //               tblAreaId: 0,
  //             },
  //           ],
  //         },
  //       );

  //       console.log(resposne);
  //     } catch (err) {
  //       console.log(err);
  //     }
  //   })();
  // };

  const getDatesForNextWeek = (baseDateStr?: string, weekOffset = 0) => {
    const dates: string[] = [];
    const base = baseDateStr ? new Date(baseDateStr) : new Date();

    const normalized = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate(),
    );

    const day = normalized.getDay();
    const daysUntilMonday = (1 - day + 7) % 7;

    const startMonday = new Date(normalized);
    startMonday.setDate(
      normalized.getDate() + daysUntilMonday + weekOffset * 7,
    );

    for (let i = 0; i < 7; i++) {
      const d = new Date(startMonday);
      d.setDate(startMonday.getDate() + i);
      dates.push(formatDate(d));
    }

    return dates;
  };

  const weekDates = getDatesForNextWeek(effectiveDate, 0);
  const weekDates2 = getDatesForNextWeek(effectiveDate, 1);

  const getHourDiff = (start: string, finish: string) => {
    if (!start || !finish) return 0;
    const [sh, sm] = start.split(':').map(Number);
    const [fh, fm] = finish.split(':').map(Number);
    const startMinutes = sh * 60 + sm;
    const finishMinutes = fh * 60 + fm;
    let diff = finishMinutes - startMinutes;
    if (diff < 0) {
      diff += 24 * 60;
    }
    return diff > 0 ? +(diff / 60).toFixed(2) : 0;
  };
  const formatEffectiveDateDisplay = (dateStr?: string) => {
    if (!dateStr) return formatDate(new Date());

    const normalized = dateStr.replace(/\//g, '-').trim();

    const d = dayjs(normalized);

    if (!d.isValid()) {
      const parsed = new Date(dateStr);
      if (!Number.isNaN(parsed.getTime())) {
        return formatDate(parsed);
      }
      return dateStr;
    }

    return d.format('D MMM YYYY');
  };
  // call this whenever user clicks the pencil/edit icon for a day's breaks
  const openBreakEditor = (weekIndex: number, dayIndex: number) => {
    setOpenBreakPanel(true);
    setWeekClickId(weekIndex);
    setBreakClickId(dayIndex);
  };

  const handleWeekDayChange = (
    dayIndex: number,
    rangeIndex: number,
    field: 'start' | 'finish',
    value: string,
    alternate?: boolean,
  ) => {
    const updated = structuredClone(weekDays); // deep clone

    if (alternate) {
      updated[dayIndex].alternateweek[rangeIndex].hours[field] = value;
      const { start, finish } =
        updated[dayIndex].alternateweek[rangeIndex].hours;

      if (
        start &&
        finish &&
        /^([01]\d|2[0-3]):([0-5]\d)$/.test(start) &&
        /^([01]\d|2[0-3]):([0-5]\d)$/.test(finish)
      ) {
        updated[dayIndex].alternateweek[rangeIndex].hoursPerWeek = getHourDiff(
          start,
          finish,
        );
      } else {
        updated[dayIndex].alternateweek[rangeIndex].hoursPerWeek = 0;
      }
    } else {
      updated[dayIndex].week[rangeIndex].hours[field] = value;
      const { start, finish } = updated[dayIndex].week[rangeIndex].hours;

      if (
        start &&
        finish &&
        /^([01]\d|2[0-3]):([0-5]\d)$/.test(start) &&
        /^([01]\d|2[0-3]):([0-5]\d)$/.test(finish)
      ) {
        updated[dayIndex].week[rangeIndex].hoursPerWeek = getHourDiff(
          start,
          finish,
        );
      } else {
        updated[dayIndex].week[rangeIndex].hoursPerWeek = 0;
      }
    }

    setWeekDays(updated);
  };

  const handleCloseDrawer = () => {
    setOpenBreakPanel(false);
  };

  const copyDayData = (
    weekDays: any,
    weekIndex: any,
    sourceDayIndex: any,
    copyType: any,
    alternate?: boolean,
  ) => {
    const updatedWeeks = structuredClone(weekDays);
    if (alternate) {
      const sourceDay = updatedWeeks[weekIndex].alternateweek[sourceDayIndex];

      const dataToCopy = {
        hours: { ...sourceDay.hours },
        hoursPerWeek: sourceDay.hoursPerWeek,
        breaks: sourceDay.breaks,
        breaksArray: structuredClone(sourceDay.breaksArray),
        area: sourceDay.area,
      };

      const weekdayIndices = [0, 1, 2, 3, 4]; // Monday to Friday
      const weekendIndices = [5, 6]; // Saturday, Sunday
      const fullWeekIndices = [0, 1, 2, 3, 4, 5, 6]; // All days

      let targetIndices = [];

      switch (copyType) {
        case 'weekdays':
          targetIndices = weekdayIndices;
          break;
        case 'weekend':
          targetIndices = weekendIndices;
          break;
        case 'fullweek':
          targetIndices = fullWeekIndices;
          break;
        default:
          return weekDays;
      }

      for (const dayIndex of targetIndices) {
        if (dayIndex !== sourceDayIndex) {
          updatedWeeks[weekIndex].alternateweek[dayIndex] = {
            ...updatedWeeks[weekIndex].alternateweek[dayIndex],
            ...dataToCopy,
          };
        }
      }

      return updatedWeeks;
    } else {
      console.log(' week copy');

      const sourceDay = updatedWeeks[weekIndex].week[sourceDayIndex];

      const dataToCopy = {
        hours: { ...sourceDay.hours },
        hoursPerWeek: sourceDay.hoursPerWeek,
        breaks: sourceDay.breaks,
        breaksArray: structuredClone(sourceDay.breaksArray),
        area: sourceDay.area,
      };

      const weekdayIndices = [0, 1, 2, 3, 4]; // Monday to Friday
      const weekendIndices = [5, 6]; // Saturday, Sunday
      const fullWeekIndices = [0, 1, 2, 3, 4, 5, 6]; // All days

      let targetIndices = [];

      switch (copyType) {
        case 'weekdays':
          targetIndices = weekdayIndices;
          break;
        case 'weekend':
          targetIndices = weekendIndices;
          break;
        case 'fullweek':
          targetIndices = fullWeekIndices;
          break;
        default:
          return weekDays;
      }

      for (const dayIndex of targetIndices) {
        if (dayIndex !== sourceDayIndex) {
          updatedWeeks[weekIndex].week[dayIndex] = {
            ...updatedWeeks[weekIndex].week[dayIndex],
            ...dataToCopy,
          };
        }
      }

      return updatedWeeks;
    }
  };
  const handleClear = (weekIndex: any, alternate: boolean) => {
    if (alternate) {
      setWeekDays((prevWeekDays) =>
        prevWeekDays.map((weekData, index) => ({
          ...weekData,
          alternateweek: weekData.alternateweek.map(
            (dayData: any, dayIndex: number) =>
              dayIndex === weekIndex
                ? {
                    ...dayData,
                    hours: { start: '', finish: '' },
                    hoursPerWeek: 0,
                    breaks: 0,
                    breaksArray: [
                      { startTime: '', endTime: '', paid: false, min: 0 },
                    ],
                    area: '',
                  }
                : dayData,
          ),
        })),
      );
    } else {
      setWeekDays((prevWeekDays) =>
        prevWeekDays.map((weekData, index) => ({
          ...weekData,
          week: weekData.week.map((dayData: any, dayIndex: number) =>
            dayIndex === weekIndex
              ? {
                  ...dayData,
                  hours: { start: '', finish: '' },
                  hoursPerWeek: 0,
                  breaks: 0,
                  breaksArray: [
                    { startTime: '', endTime: '', paid: false, min: 0 },
                  ],
                  area: '',
                }
              : dayData,
          ),
        })),
      );
    }
  };

  const renderActions = () => {
    return [
      {
        label: 'Save',
        onClick: () => {
          handleCloseDrawer();
        },
        variant: 'primary' as const,
        type: 'submit' as const,
      },
      {
        label: 'Cancel',
        variant: 'dark' as const,
        onClick: () => {
          handleCloseDrawer();
        },
        type: 'button' as const,
      },
    ];
  };

  const handleAddNewBreak = () => {
    const updated = [...weekDays];
    updated[weekclickId].week[breakclickId].breaksArray.push({
      startTime: '',
      endTime: '',
      paid: false,
      min: 0,
    });
    setWeekDays(updated);
  };

  const handleRemoveNewBreak = (index: number) => {
    const updated = [...weekDays];
    updated[weekclickId].week[breakclickId].breaksArray = updated[
      weekclickId
    ].week[breakclickId].breaksArray.filter((_: any, i: number) => i !== index);
    setWeekDays(updated);
  };

  const getBreakMinutes = (start: string, end: string) => {
    if (!start || !end) return 0;
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const startMins = sh * 60 + sm;
    const endMins = eh * 60 + em;
    let diff = endMins - startMins;
    if (diff < 0) diff += 24 * 60; // handle overnight
    return diff;
  };
  console.log(effectiveDate, 'effectiveDate');

  return (
    <>
      {weeklyAvailability === 'Alternate Weekly' ? (
        <p className="text-base font-semibold">Week A</p>
      ) : (
        <>
          <p className="text-sm font-semibold">Same Week</p>
          <p className="text-sm font-semibold pt-5">Same Every Week</p>
        </>
      )}
      <Divider
        sx={{
          margin: '20px 0',
          borderColor: 'rgba(243, 243, 243, 1)',
          opacity: '1',
        }}
      />
      <div>
        <div className="-ml-5 table-responsive form-group">
          <Box
            sx={{
              overflowX: 'auto',
              // Thin scrollbar styles
              '&::-webkit-scrollbar': {
                height: '6px', // Thin scrollbar height
              },
              '&::-webkit-scrollbar-track': {
                backgroundColor: '#f1f1f1',
                borderRadius: '10px',
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: '#888',
                borderRadius: '10px',
                '&:hover': {
                  backgroundColor: '#555',
                },
              },
              // Firefox thin scrollbar
              scrollbarWidth: 'thin',
              scrollbarColor: '#888 #f1f1f1',
            }}
          >
            <Table
              style={{
                tableLayout: 'fixed',
                width: '100%',
                border: 'none',
                minWidth: '900px',
              }}
              sx={{
                '& .MuiTableCell-root': {
                  border: 'none',
                  backgroundColor: 'transparent',
                },
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell
                    style={{
                      width: '18%',
                      border: 'none',
                      backgroundColor: 'transparent',
                      verticalAlign: 'top',
                    }}
                  >
                    Date From{' '}
                    {formatEffectiveDateDisplay(effectiveDate) ||
                      formatDate(currentDate)}
                  </TableCell>
                  <TableCell
                    style={{
                      width: '10%',
                      border: 'none',
                      backgroundColor: 'transparent',
                      verticalAlign: 'top',
                    }}
                  >
                    Start
                  </TableCell>
                  <TableCell
                    style={{
                      width: '10%',
                      border: 'none',
                      backgroundColor: 'transparent',
                      verticalAlign: 'top',
                    }}
                  >
                    Finish
                  </TableCell>
                  <TableCell
                    style={{
                      width: '10%',
                      border: 'none',
                      backgroundColor: 'transparent',
                      verticalAlign: 'top',
                    }}
                  >
                    Hours <br />
                    <span className="text-sm font-normal">Total</span>
                  </TableCell>
                  <TableCell
                    style={{
                      width: '10%',
                      border: 'none',
                      backgroundColor: 'transparent',
                      verticalAlign: 'top',
                    }}
                  >
                    Breaks <br />
                    <span className="text-sm font-normal">Paid/Unpaid</span>
                  </TableCell>
                  <TableCell
                    style={{
                      width: '8%',
                      border: 'none',
                      backgroundColor: 'transparent',
                      verticalAlign: 'top',
                    }}
                  >
                    Hours <br />
                    <span className="text-sm font-normal">Total</span>
                  </TableCell>
                  <TableCell
                    style={{
                      width: '15%',
                      border: 'none',
                      backgroundColor: 'transparent',
                      verticalAlign: 'top',
                    }}
                  >
                    Area
                  </TableCell>
                  <TableCell
                    style={{
                      width: '5%',
                      border: 'none',
                      backgroundColor: 'transparent',
                      verticalAlign: 'top',
                    }}
                  ></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {weekDays.map((week: any, weekIndex: number) =>
                  week.week.map((day: any, dayIndex: number) => {
                    return (
                      <TableRow key={`${weekIndex}-${dayIndex}`}>
                        <TableCell
                          style={{
                            border: 'none',
                            backgroundColor: 'transparent',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}
                          >
                            <div>
                              <p
                                style={{
                                  fontSize: 'var(--font-16)',
                                  fontWeight: '600',
                                }}
                              >
                                {day.day}
                              </p>
                              <p
                                style={{
                                  fontSize: 'var(--font-14)',
                                  fontWeight: '400',
                                }}
                              >
                                {weekDates[dayIndex]}
                              </p>
                            </div>
                            {day.day.length !== 0 && (
                              <>
                                <button
                                  className="btn btn-outline-primary btn-small copy-btn "
                                  onClick={(e) =>
                                    handleMenuOpen(e, weekIndex, dayIndex)
                                  }
                                >
                                  <img src={AddIcon} alt="AddIcon" />
                                </button>
                                {menuRow &&
                                  menuRow.weekIdx === weekIndex &&
                                  menuRow.dayIdx === dayIndex && (
                                    <Menu
                                      className="custom-dropdown"
                                      anchorEl={menuAnchorEl}
                                      open={Boolean(menuAnchorEl)}
                                      onClose={() => handleMenuClose(null)}
                                      anchorOrigin={{
                                        vertical: 'bottom',
                                        horizontal: 'left',
                                      }}
                                    >
                                      <MenuItem
                                        onClick={() =>
                                          handleMenuClose(
                                            'shift',
                                            weekIndex,
                                            dayIndex,
                                          )
                                        }
                                      >
                                        Shift
                                      </MenuItem>
                                      <MenuItem
                                        onClick={() =>
                                          handleMenuClose(
                                            'rosteredDayOff',
                                            weekIndex,
                                            dayIndex,
                                          )
                                        }
                                      >
                                        Rostered Day Off
                                      </MenuItem>
                                      <MenuItem
                                        onClick={() =>
                                          handleMenuClose(
                                            'copyToWeekdays',
                                            weekIndex,
                                            dayIndex,
                                          )
                                        }
                                      >
                                        Copy to Weekdays
                                      </MenuItem>
                                      <MenuItem
                                        onClick={() =>
                                          handleMenuClose(
                                            'copyToWeekend',
                                            weekIndex,
                                            dayIndex,
                                          )
                                        }
                                      >
                                        Copy to Weekend
                                      </MenuItem>
                                      <MenuItem
                                        onClick={() =>
                                          handleMenuClose(
                                            'copyToFullWeek',
                                            weekIndex,
                                            dayIndex,
                                          )
                                        }
                                      >
                                        Copy to Full Week
                                      </MenuItem>
                                    </Menu>
                                  )}
                              </>
                            )}
                          </div>
                        </TableCell>

                        <TableCell
                          style={{
                            border: 'none',
                            backgroundColor: 'transparent',
                          }}
                        >
                          <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <TimePicker
                              value={
                                day.hours.start
                                  ? dayjs(day.hours.start, 'HH:mm')
                                  : null
                              }
                              onChange={(newValue) => {
                                const timeString = newValue
                                  ? newValue.format('HH:mm')
                                  : '';
                                handleWeekDayChange(
                                  weekIndex,
                                  dayIndex,
                                  'start',
                                  timeString,
                                  false,
                                );
                              }}
                              ampm={false}
                              format="HH:mm"
                              slotProps={{
                                textField: {
                                  size: 'small',
                                  color: 'info',
                                  placeholder: '--:--',
                                  sx: {
                                    width: '90px !important',
                                    '& .MuiOutlinedInput-root': {
                                      paddingRight: '18px', // Reduced from default 14px
                                    },
                                    '& .MuiInputBase-input': {
                                      padding: '0px 1px', // Reduced padding
                                      textAlign: 'center', // Optional: center the text
                                    },
                                  },
                                  InputProps: {
                                    endAdornment: null, // This removes the clock icon
                                  },
                                },
                              }}
                            />
                          </LocalizationProvider>
                        </TableCell>

                        <TableCell
                          style={{
                            border: 'none',
                            backgroundColor: 'transparent',
                          }}
                        >
                          <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DesktopDateTimePicker
                              value={
                                day.hours.finish
                                  ? dayjs(day.hours.finish, 'HH:mm')
                                  : null
                              }
                              onChange={(newValue) => {
                                const timeString = newValue
                                  ? newValue.format('HH:mm')
                                  : '';
                                handleWeekDayChange(
                                  weekIndex,
                                  dayIndex,
                                  'finish',
                                  timeString,
                                  false,
                                );
                              }}
                              ampm={false}
                              format="HH:mm"
                              slotProps={{
                                textField: {
                                  size: 'small',
                                  color: 'info',
                                  placeholder: '--:--',
                                  sx: {
                                    width: '90px !important',
                                    '& .MuiOutlinedInput-root': {
                                      paddingRight: '18px', // Reduced from default 14px
                                    },
                                    '& .MuiInputBase-input': {
                                      padding: '0px 1px', // Reduced padding
                                      textAlign: 'center', // Optional: center the text
                                    },
                                  },
                                  InputProps: {
                                    endAdornment: null, // This removes the clock icon
                                  },
                                },
                              }}
                            />
                          </LocalizationProvider>
                        </TableCell>
                        <TableCell
                          style={{
                            border: 'none',
                            backgroundColor: 'transparent',
                          }}
                        >
                          {/* Hours total, formatted as Xh Ym */}
                          {(() => {
                            const totalMinutes = Math.round(
                              day.hoursPerWeek * 60,
                            );
                            const h = Math.floor(totalMinutes / 60);
                            const m = totalMinutes % 60;
                            if (totalMinutes <= 0) return <span>0h 0m</span>;
                            return (
                              <span>
                                {h}h {m}m
                              </span>
                            );
                          })()}
                        </TableCell>
                        <TableCell
                          style={{
                            border: 'none',
                            backgroundColor: 'transparent',
                          }}
                        >
                          {/* Breaks Paid/Unpaid placeholder */}

                          <Box display="flex" flexDirection="column" gap={1}>
                            {/* Row 1 */}
                            <Box display="flex" alignItems="center" gap={1}>
                              <Typography variant="body1">
                                {(() => {
                                  const paidMinutes = day.breaksArray
                                    .filter((b: any) => !b.paid)
                                    .reduce(
                                      (acc: any, b: any) =>
                                        acc +
                                        getBreakMinutes(b.startTime, b.endTime),
                                      0,
                                    );
                                  return `${paidMinutes} min`;
                                })()}
                              </Typography>
                              <IconButton
                                size="small"
                                sx={{ p: 0, color: '#01ADEF' }}
                                onClick={() =>
                                  openBreakEditor(weekIndex, dayIndex)
                                }
                              >
                                {/* <EditIcon fontSize="small" /> */}
                                <img src={UnderlinePencil} alt="breaks-icon" />
                              </IconButton>
                            </Box>

                            {/* Row 2 */}
                            <Box display="flex" alignItems="center" gap={1}>
                              <Typography variant="body1">
                                {(() => {
                                  const paidMinutes = day.breaksArray
                                    .filter((b: any) => b.paid)
                                    .reduce(
                                      (acc: any, b: any) =>
                                        acc +
                                        getBreakMinutes(b.startTime, b.endTime),
                                      0,
                                    );
                                  return `${paidMinutes} min`;
                                })()}
                              </Typography>
                            </Box>
                          </Box>

                          {/* <span>{day.breaks}</span>
            <img src={UnderlinePencil} alt='breaks-icon' /> */}
                        </TableCell>
                        <TableCell
                          style={{
                            border: 'none',
                            backgroundColor: 'transparent',
                          }}
                        >
                          <span>
                            {(() => {
                              // sum all break durations
                              const totalBreakMinutes = day.breaksArray
                                .filter((b: any) => !b.paid)
                                .reduce((acc: number, b: any) => {
                                  if (!b.startTime || !b.endTime) return acc;
                                  const [sh, sm] = b.startTime
                                    .split(':')
                                    .map(Number);
                                  const [eh, em] = b.endTime
                                    .split(':')
                                    .map(Number);
                                  const startMins = sh * 60 + sm;
                                  const endMins = eh * 60 + em;
                                  let diff = endMins - startMins;
                                  if (diff < 0) diff += 24 * 60; // handle overnight
                                  return acc + diff;
                                }, 0);

                              // format as h/m
                              const h = Math.floor(totalBreakMinutes / 60);
                              const m = totalBreakMinutes % 60;
                              return `${h}h ${m}m`;
                            })()}
                          </span>
                        </TableCell>
                        <TableCell
                          style={{
                            border: 'none',
                            backgroundColor: 'transparent',
                          }}
                        >
                          <SearchableSelect
                            name="area"
                            options={allArea.map((a) => ({
                              label: a.areaName,
                              value: a.tenantAreaId,
                            }))}
                            value={day.area} // <-- bind value from state
                            onChange={(e: SelectChangeEvent<string>) => {
                              const { value } = e.target;

                              const updated = [...weekDays];
                              updated[weekIndex].week[dayIndex].area =
                                value || '';
                              setWeekDays(updated);
                            }}
                            // error={!!errors.state}
                            placeholder="Select Area"
                            searchConfig={{
                              placeholder: 'Search area',
                            }}
                          />
                          {/* <button
              className="btn btn-white btn-input filter-selectbox"
              onClick={(event) => handleClick(event, 'area')}
            >
              <span className="filter-default-option">Select Area</span>
              <img src={FilterCaret} alt="filter-caret" />
            </button> */}
                          {/* <Select value="Select Area" variant="outlined" size="small">
              <MenuItem value="Select Area">Select Area</MenuItem>
            </Select> */}
                        </TableCell>
                        <TableCell
                          style={{
                            border: 'none',
                            backgroundColor: 'transparent',
                          }}
                        >
                          <button
                            onClick={() => handleClear(dayIndex, false)}
                            className="btn btn-outline-danger btn-small copy-btn"
                          >
                            <img alt="delete-icon" src={DeleteIconStaff} />
                          </button>
                        </TableCell>
                      </TableRow>
                    );
                  }),
                )}
              </TableBody>
            </Table>
          </Box>
        </div>
        <PrimaryOffCanvas
          title="Breaks"
          width="xl"
          side="right"
          open={openBreakPanel}
          onClose={handleCloseDrawer}
          leftActions={renderActions()}
        >
          <div className="form-container">
            <div className="inner-form-section">
              {weekDays[weekclickId].week[breakclickId].breaksArray.length >
                0 &&
                weekDays[weekclickId].week[breakclickId].breaksArray.map(
                  (brk: any, index: number) => (
                    <div className="form-group" key={index + 1}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          bgcolor: '#f9fafb',
                        }}
                      >
                        <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
                          <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                              <DesktopDateTimePicker
                                value={
                                  brk.startTime
                                    ? dayjs(brk.startTime, 'HH:mm')
                                    : null
                                }
                                onChange={(newValue) => {
                                  const timeString = newValue
                                    ? newValue.format('HH:mm')
                                    : '';
                                  const updated = [...weekDays];
                                  updated[weekclickId].week[
                                    breakclickId
                                  ].breaksArray[index].startTime = timeString;
                                  setWeekDays(updated);
                                }}
                                ampm={false} // forces 24-hour format
                                format="HH:mm"
                                slotProps={{
                                  textField: {
                                    size: 'small',
                                    color: 'info',
                                    placeholder: '--:--',
                                    sx: {
                                      width: '90px !important',
                                      '& .MuiOutlinedInput-root': {
                                        paddingRight: '18px', // Reduced from default 14px
                                      },
                                      '& .MuiInputBase-input': {
                                        padding: '0px 1px', // Reduced padding
                                        textAlign: 'center', // Optional: center the text
                                      },
                                    },
                                    InputProps: {
                                      endAdornment: null, // This removes the clock icon
                                    },
                                  },
                                }}
                              />
                            </LocalizationProvider>
                          </Grid>
                          <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                              <DesktopDateTimePicker
                                value={
                                  brk.endTime
                                    ? dayjs(brk.endTime, 'HH:mm')
                                    : null
                                }
                                onChange={(newValue) => {
                                  const timeString = newValue
                                    ? newValue.format('HH:mm')
                                    : '';
                                  const updated = [...weekDays];
                                  updated[weekclickId].week[
                                    breakclickId
                                  ].breaksArray[index].endTime = timeString;
                                  setWeekDays(updated);
                                }}
                                ampm={false} // forces 24-hour format
                                format="HH:mm"
                                slotProps={{
                                  textField: {
                                    size: 'small',
                                    color: 'info',
                                    placeholder: '--:--',
                                    sx: {
                                      width: '90px !important',
                                      '& .MuiOutlinedInput-root': {
                                        paddingRight: '18px', // Reduced from default 14px
                                      },
                                      '& .MuiInputBase-input': {
                                        padding: '0px 1px', // Reduced padding
                                        textAlign: 'center', // Optional: center the text
                                      },
                                    },
                                    InputProps: {
                                      endAdornment: null, // This removes the clock icon
                                    },
                                  },
                                }}
                              />
                            </LocalizationProvider>
                          </Grid>
                          <Grid
                            item
                            xs={12}
                            sm={12}
                            md={1.3}
                            lg={1.3}
                            xl={1.3}
                            alignItems={'center'}
                            display="flex"
                          >
                            <FormControlLabel
                              control={
                                <Checkbox
                                  size="small"
                                  checked={brk.paid}
                                  onChange={(e) => {
                                    const updated = [...weekDays];
                                    updated[weekclickId].week[
                                      breakclickId
                                    ].breaksArray[index].paid =
                                      e.target.checked;
                                    setWeekDays(updated);
                                  }}
                                />
                              }
                              label="Paid"
                              sx={{ m: 0 }}
                            />
                          </Grid>
                          <Grid
                            item
                            xs={12}
                            sm={12}
                            md={1.3}
                            lg={1.3}
                            xl={1.3}
                            alignItems={'center'}
                            display="flex"
                          >
                            <Typography variant="body2" paddingLeft={1}>
                              {(() => {
                                const start = brk.startTime;
                                const finish = brk.endTime;
                                if (
                                  start &&
                                  finish &&
                                  /^([01]\d|2[0-3]):([0-5]\d)$/.test(start) &&
                                  /^([01]\d|2[0-3]):([0-5]\d)$/.test(finish)
                                ) {
                                  const [sh, sm] = start.split(':').map(Number);
                                  const [fh, fm] = finish
                                    .split(':')
                                    .map(Number);
                                  const startMinutes = sh * 60 + sm;
                                  const finishMinutes = fh * 60 + fm;
                                  let diff = finishMinutes - startMinutes;
                                  if (diff < 0) diff += 24 * 60;
                                  return (
                                    <span
                                      style={{
                                        marginLeft: 8,
                                        color: '#888',
                                        fontSize: 12,
                                      }}
                                    >
                                      {diff} min
                                    </span>
                                  );
                                }
                                return (
                                  <span style={{ marginLeft: 8 }}>0 min</span>
                                );
                              })()}
                            </Typography>
                          </Grid>
                          <Grid
                            item
                            xs={12}
                            sm={12}
                            md={0.5}
                            lg={0.5}
                            xl={0.5}
                            alignItems={'center'}
                            display="flex"
                          >
                            <IconButton
                              color="error"
                              onClick={handleAddNewBreak}
                            >
                              <img src={AddIcon} alt="Add-icon" />
                            </IconButton>
                          </Grid>
                          <Grid
                            item
                            xs={12}
                            sm={12}
                            md={1}
                            lg={1}
                            xl={1}
                            alignItems={'center'}
                            display="flex"
                          >
                            <IconButton
                              color="error"
                              onClick={() => handleRemoveNewBreak(index)}
                            >
                              <img src={DeleteIconStaff} alt="delete-icon" />
                            </IconButton>
                          </Grid>
                        </Grid>
                      </Paper>
                    </div>
                  ),
                )}
            </div>
          </div>
        </PrimaryOffCanvas>
        {/* <div className="btn-container btn-gap flex">
        <button className="btn btn-outline-primary btn-small">
          <img src={AddIcon} alt="add-icon" />
          <span>Week</span>
        </button>
        <button className="btn btn-outline-danger btn-small">
          <img src={DeleteIconStaff} alt="delete-icon" />
          <span>Week</span>
        </button>
      </div> */}
      </div>

      {weeklyAvailability === 'Alternate Weekly' && (
        <>
          <p className="text-base font-semibold">Week B</p>
          <Divider
            sx={{
              margin: '20px 0',
              borderColor: 'rgba(243, 243, 243, 1)',
              opacity: '1',
            }}
          />
          <div style={{ padding: '4px 0 10px 0' }}>
            <div className="-ml-5 table-responsive form-group">
              <Box
                sx={{
                  overflowX: 'auto',
                  // Thin scrollbar styles
                  '&::-webkit-scrollbar': {
                    height: '6px', // Thin scrollbar height
                  },
                  '&::-webkit-scrollbar-track': {
                    backgroundColor: '#f1f1f1',
                    borderRadius: '10px',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: '#888',
                    borderRadius: '10px',
                    '&:hover': {
                      backgroundColor: '#555',
                    },
                  },
                  // Firefox thin scrollbar
                  scrollbarWidth: 'thin',
                  scrollbarColor: '#888 #f1f1f1',
                }}
              >
                <Table
                  style={{
                    tableLayout: 'fixed',
                    width: '100%',
                    border: 'none',
                    minWidth: '900px',
                    overflowX: 'auto',
                  }}
                  sx={{
                    '& .MuiTableCell-root': {
                      border: 'none',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell
                        style={{
                          width: '16%',
                          border: 'none',
                          backgroundColor: 'transparent',
                          verticalAlign: 'top',
                        }}
                      >
                        Date From{' '}
                        {formatEffectiveDateDisplay(effectiveDate) ||
                          formatDate(currentDate)}
                      </TableCell>
                      <TableCell
                        style={{
                          width: '10%',
                          border: 'none',
                          backgroundColor: 'transparent',
                          verticalAlign: 'top',
                        }}
                      >
                        Start
                      </TableCell>
                      <TableCell
                        style={{
                          width: '10%',
                          border: 'none',
                          backgroundColor: 'transparent',
                          verticalAlign: 'top',
                        }}
                      >
                        Finish
                      </TableCell>
                      <TableCell
                        style={{
                          width: '10%',
                          border: 'none',
                          backgroundColor: 'transparent',
                          verticalAlign: 'top',
                        }}
                      >
                        Hours <br />
                        <span className="text-sm font-normal">Total</span>
                      </TableCell>
                      <TableCell
                        style={{
                          width: '14%',
                          border: 'none',
                          backgroundColor: 'transparent',
                          verticalAlign: 'top',
                        }}
                      >
                        Breaks <br />
                        <span className="text-sm font-normal">Paid/Unpaid</span>
                      </TableCell>
                      <TableCell
                        style={{
                          width: '10%',
                          border: 'none',
                          backgroundColor: 'transparent',
                          verticalAlign: 'top',
                        }}
                      >
                        Hours <br />
                        <span className="text-sm font-normal">Total</span>
                      </TableCell>
                      <TableCell
                        style={{
                          width: '15%',
                          border: 'none',
                          backgroundColor: 'transparent',
                          verticalAlign: 'top',
                        }}
                      >
                        Area
                      </TableCell>
                      <TableCell
                        style={{
                          width: '5%',
                          border: 'none',
                          backgroundColor: 'transparent',
                          verticalAlign: 'top',
                        }}
                      ></TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {weekDays.map((week: any, weekIndex: number) =>
                      week.alternateweek.map((day: any, dayIndex: number) => {
                        return (
                          <TableRow key={`${weekIndex}-${dayIndex}`}>
                            <TableCell
                              style={{
                                border: 'none',
                                backgroundColor: 'transparent',
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                }}
                              >
                                <div>
                                  <p
                                    style={{
                                      fontSize: 'var(--font-16)',
                                      fontWeight: '600',
                                    }}
                                  >
                                    {day.day}
                                  </p>
                                  <p
                                    style={{
                                      fontSize: 'var(--font-14)',
                                      fontWeight: '400',
                                    }}
                                  >
                                    {weekDates2[dayIndex]}
                                  </p>
                                </div>
                                {day.day.length !== 0 && (
                                  <>
                                    <button
                                      className="btn btn-outline-primary btn-small copy-btn"
                                      onClick={(e) =>
                                        handleAlternateMenuOpen(
                                          e,
                                          weekIndex,
                                          dayIndex,
                                        )
                                      }
                                    >
                                      <img src={AddIcon} alt="AddIcon" />
                                    </button>

                                    {menuRow &&
                                      menuRow.weekIdx === weekIndex &&
                                      menuRow.dayIdx === dayIndex && (
                                        <Menu
                                          className="custom-dropdown"
                                          anchorEl={menuAnchorALEl}
                                          open={Boolean(menuAnchorALEl)}
                                          onClose={() => handleMenuClose(null)}
                                          anchorOrigin={{
                                            vertical: 'bottom',
                                            horizontal: 'left',
                                          }}
                                        >
                                          <MenuItem
                                            onClick={() =>
                                              handleMenuClose(
                                                'shift',
                                                weekIndex,
                                                dayIndex,
                                                true,
                                              )
                                            }
                                          >
                                            Shift
                                          </MenuItem>
                                          <MenuItem
                                            onClick={() =>
                                              handleMenuClose(
                                                'rosteredDayOff',
                                                weekIndex,
                                                dayIndex,
                                                true,
                                              )
                                            }
                                          >
                                            Rostered Day Off
                                          </MenuItem>
                                          <MenuItem
                                            onClick={() =>
                                              handleMenuClose(
                                                'copyToWeekdays',
                                                weekIndex,
                                                dayIndex,
                                                true,
                                              )
                                            }
                                          >
                                            Copy to Weekdays
                                          </MenuItem>
                                          <MenuItem
                                            onClick={() =>
                                              handleMenuClose(
                                                'copyToWeekend',
                                                weekIndex,
                                                dayIndex,
                                                true,
                                              )
                                            }
                                          >
                                            Copy to Weekend
                                          </MenuItem>
                                          <MenuItem
                                            onClick={() =>
                                              handleMenuClose(
                                                'copyToFullWeek',
                                                weekIndex,
                                                dayIndex,
                                                true,
                                              )
                                            }
                                          >
                                            Copy to Full Week
                                          </MenuItem>
                                        </Menu>
                                      )}
                                  </>
                                )}
                              </div>
                            </TableCell>

                            <TableCell
                              style={{
                                border: 'none',
                                backgroundColor: 'transparent',
                              }}
                            >
                              <TextField
                                type="time"
                                value={day.hours.start}
                                color="info"
                                size="small"
                                InputLabelProps={{ shrink: true }}
                                inputProps={{ style: { padding: 0 } }}
                                onChange={(e) =>
                                  handleWeekDayChange(
                                    weekIndex,
                                    dayIndex,
                                    'start',
                                    e.target.value,
                                    true,
                                  )
                                }
                              />
                            </TableCell>
                            <TableCell
                              style={{
                                border: 'none',
                                backgroundColor: 'transparent',
                              }}
                            >
                              <TextField
                                type="time"
                                value={day.hours.finish}
                                color="info"
                                size="small"
                                InputLabelProps={{ shrink: true }}
                                inputProps={{ style: { padding: 0 } }}
                                onChange={(e) =>
                                  handleWeekDayChange(
                                    weekIndex,
                                    dayIndex,
                                    'finish',
                                    e.target.value,
                                    true,
                                  )
                                }
                              />
                            </TableCell>
                            <TableCell
                              style={{
                                border: 'none',
                                backgroundColor: 'transparent',
                              }}
                            >
                              {/* Hours total, formatted as Xh Ym */}
                              {(() => {
                                const totalMinutes = Math.round(
                                  day.hoursPerWeek * 60,
                                );
                                const h = Math.floor(totalMinutes / 60);
                                const m = totalMinutes % 60;
                                if (totalMinutes <= 0)
                                  return <span>0h 0m</span>;
                                return (
                                  <span>
                                    {h}h {m}m
                                  </span>
                                );
                              })()}
                            </TableCell>
                            <TableCell
                              style={{
                                border: 'none',
                                backgroundColor: 'transparent',
                              }}
                            >
                              {/* Breaks Paid/Unpaid placeholder */}

                              <Box
                                display="flex"
                                flexDirection="column"
                                gap={1}
                              >
                                {/* Row 1 */}
                                <Box display="flex" alignItems="center" gap={1}>
                                  <Typography variant="body1">
                                    {(() => {
                                      const unpaidBreaks =
                                        day.breaksArray.filter(
                                          (b: any) => !b.paid,
                                        );
                                      const unpaidMinutes = unpaidBreaks.reduce(
                                        (acc: number, b: any) =>
                                          acc +
                                          getBreakMinutes(
                                            b.startTime,
                                            b.endTime,
                                          ),
                                        0,
                                      );
                                      return `${unpaidMinutes} min`;
                                    })()}
                                  </Typography>
                                  <IconButton
                                    size="small"
                                    sx={{ p: 0, color: '#01ADEF' }}
                                    onClick={() =>
                                      openBreakEditor(weekIndex, dayIndex)
                                    }
                                  >
                                    {/* <EditIcon fontSize="small" /> */}
                                    <img
                                      src={UnderlinePencil}
                                      alt="breaks-icon"
                                    />
                                  </IconButton>
                                </Box>

                                {/* Row 2 */}
                                <Box display="flex" alignItems="center" gap={1}>
                                  <Typography variant="body1">
                                    {(() => {
                                      const paidMinutes = day.breaksArray
                                        .filter((b: any) => b.paid)
                                        .reduce(
                                          (acc: any, b: any) =>
                                            acc +
                                            getBreakMinutes(
                                              b.startTime,
                                              b.endTime,
                                            ),
                                          0,
                                        );
                                      return `${paidMinutes} min`;
                                    })()}
                                  </Typography>
                                </Box>
                              </Box>

                              {/* <span>{day.breaks}</span>
                      <img src={UnderlinePencil} alt='breaks-icon' /> */}
                            </TableCell>
                            <TableCell
                              style={{
                                border: 'none',
                                backgroundColor: 'transparent',
                              }}
                            >
                              <span>
                                {(() => {
                                  // sum all break durations
                                  const totalBreakMinutes = day.breaksArray
                                    .filter((b: any) => !b.paid)
                                    .reduce((acc: number, b: any) => {
                                      if (!b.startTime || !b.endTime)
                                        return acc;
                                      const [sh, sm] = b.startTime
                                        .split(':')
                                        .map(Number);
                                      const [eh, em] = b.endTime
                                        .split(':')
                                        .map(Number);
                                      const startMins = sh * 60 + sm;
                                      const endMins = eh * 60 + em;
                                      let diff = endMins - startMins;
                                      if (diff < 0) diff += 24 * 60; // handle overnight
                                      return acc + diff;
                                    }, 0);

                                  // format as h/m
                                  const h = Math.floor(totalBreakMinutes / 60);
                                  const m = totalBreakMinutes % 60;
                                  return `${h}h ${m}m`;
                                })()}
                              </span>
                            </TableCell>
                            <TableCell
                              style={{
                                border: 'none',
                                backgroundColor: 'transparent',
                              }}
                            >
                              <SearchableSelect
                                name="area"
                                options={allArea.map((a) => ({
                                  label: a.areaName,
                                  value: a.tenantAreaId,
                                }))}
                                value={day.area} // <-- bind value from state
                                onChange={(e: SelectChangeEvent<string>) => {
                                  const { value } = e.target;

                                  const updated = [...weekDays];
                                  updated[weekIndex].alternateweek[
                                    dayIndex
                                  ].area = value || '';
                                  setWeekDays(updated);
                                }}
                                // error={!!errors.state}
                                placeholder="Select Area"
                                searchConfig={{
                                  placeholder: 'Search area',
                                }}
                              />
                              {/* <button
                        className="btn btn-white btn-input filter-selectbox"
                        onClick={(event) => handleClick(event, 'area')}
                      >
                        <span className="filter-default-option">Select Area</span>
                        <img src={FilterCaret} alt="filter-caret" />
                      </button> */}
                              {/* <Select value="Select Area" variant="outlined" size="small">
                        <MenuItem value="Select Area">Select Area</MenuItem>
                      </Select> */}
                            </TableCell>
                            <TableCell
                              style={{
                                border: 'none',
                                backgroundColor: 'transparent',
                              }}
                            >
                              <button
                                onClick={() => handleClear(dayIndex, true)}
                                className="btn btn-outline-danger btn-small copy-btn"
                              >
                                <img alt="delete-icon" src={DeleteIconStaff} />
                              </button>
                            </TableCell>
                          </TableRow>
                        );
                      }),
                    )}
                  </TableBody>
                </Table>
              </Box>
            </div>
            <PrimaryOffCanvas
              title="Breaks"
              width="xl"
              side="right"
              open={openBreakPanel}
              onClose={handleCloseDrawer}
              leftActions={renderActions()}
            >
              <div className="form-container">
                <div className="inner-form-section">
                  {weekDays[weekclickId].alternateweek[breakclickId].breaksArray
                    .length > 0 &&
                    weekDays[weekclickId].alternateweek[
                      breakclickId
                    ].breaksArray.map((brk: any, index: number) => (
                      <div className="form-group" key={index}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            bgcolor: '#f9fafb',
                          }}
                        >
                          <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
                            <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                              <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DesktopDateTimePicker
                                  value={
                                    brk.startTime
                                      ? dayjs(brk.startTime, 'HH:mm')
                                      : null
                                  }
                                  onChange={(newValue) => {
                                    const timeString = newValue
                                      ? newValue.format('HH:mm')
                                      : '';
                                    const updated = [...weekDays];
                                    updated[weekclickId].alternateweek[
                                      breakclickId
                                    ].breaksArray[index].startTime = timeString;
                                    setWeekDays(updated);
                                  }}
                                  ampm={false} // forces 24-hour format
                                  format="HH:mm"
                                  slotProps={{
                                    textField: {
                                      size: 'small',
                                      color: 'info',
                                      placeholder: '--:--',
                                      sx: {
                                        width: '90px !important',
                                        '& .MuiOutlinedInput-root': {
                                          paddingRight: '18px', // Reduced from default 14px
                                        },
                                        '& .MuiInputBase-input': {
                                          padding: '0px 1px', // Reduced padding
                                          textAlign: 'center', // Optional: center the text
                                        },
                                      },
                                      InputProps: {
                                        endAdornment: null, // This removes the clock icon
                                      },
                                    },
                                  }}
                                />
                              </LocalizationProvider>
                            </Grid>
                            <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                              <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DesktopDateTimePicker
                                  value={
                                    brk.endTime
                                      ? dayjs(brk.endTime, 'HH:mm')
                                      : null
                                  }
                                  onChange={(newValue) => {
                                    const timeString = newValue
                                      ? newValue.format('HH:mm')
                                      : '';
                                    const updated = [...weekDays];
                                    updated[weekclickId].alternateweek[
                                      breakclickId
                                    ].breaksArray[index].endTime = timeString;
                                    setWeekDays(updated);
                                  }}
                                  ampm={false} // forces 24-hour format
                                  format="HH:mm"
                                  slotProps={{
                                    textField: {
                                      size: 'small',
                                      color: 'info',
                                      placeholder: '--:--',
                                      sx: {
                                        width: '90px !important',
                                        '& .MuiOutlinedInput-root': {
                                          paddingRight: '18px', // Reduced from default 14px
                                        },
                                        '& .MuiInputBase-input': {
                                          padding: '0px 1px', // Reduced padding
                                          textAlign: 'center', // Optional: center the text
                                        },
                                      },
                                      InputProps: {
                                        endAdornment: null, // This removes the clock icon
                                      },
                                    },
                                  }}
                                />
                              </LocalizationProvider>
                            </Grid>
                            <Grid
                              item
                              xs={12}
                              sm={12}
                              md={1.3}
                              lg={1.3}
                              xl={1.3}
                              alignItems={'center'}
                              display="flex"
                            >
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    size="small"
                                    checked={brk.paid}
                                    onChange={(e) => {
                                      const updated = [...weekDays];
                                      updated[weekclickId].alternateweek[
                                        breakclickId
                                      ].breaksArray[index].paid =
                                        e.target.checked;
                                      setWeekDays(updated);
                                    }}
                                  />
                                }
                                label="Paid"
                                sx={{ m: 0 }}
                              />
                            </Grid>
                            <Grid
                              item
                              xs={12}
                              sm={12}
                              md={1.3}
                              lg={1.3}
                              xl={1.3}
                              alignItems={'center'}
                              display="flex"
                            >
                              <Typography variant="body2" paddingLeft={1}>
                                {(() => {
                                  const start = brk.startTime;
                                  const finish = brk.endTime;
                                  if (
                                    start &&
                                    finish &&
                                    /^([01]\d|2[0-3]):([0-5]\d)$/.test(start) &&
                                    /^([01]\d|2[0-3]):([0-5]\d)$/.test(finish)
                                  ) {
                                    const [sh, sm] = start
                                      .split(':')
                                      .map(Number);
                                    const [fh, fm] = finish
                                      .split(':')
                                      .map(Number);
                                    const startMinutes = sh * 60 + sm;
                                    const finishMinutes = fh * 60 + fm;
                                    let diff = finishMinutes - startMinutes;
                                    if (diff < 0) diff += 24 * 60;
                                    return (
                                      <span
                                        style={{
                                          marginLeft: 8,
                                          color: '#888',
                                          fontSize: 12,
                                        }}
                                      >
                                        {diff} min
                                      </span>
                                    );
                                  }
                                  return (
                                    <span style={{ marginLeft: 8 }}>0 min</span>
                                  );
                                })()}
                              </Typography>
                            </Grid>
                            <Grid
                              item
                              xs={12}
                              sm={12}
                              md={0.5}
                              lg={0.5}
                              xl={0.5}
                              alignItems={'center'}
                              display="flex"
                            >
                              <IconButton
                                color="error"
                                onClick={handleAddNewBreak}
                              >
                                <img src={AddIcon} alt="Add-icon" />
                              </IconButton>
                            </Grid>
                            <Grid
                              item
                              xs={12}
                              sm={12}
                              md={1}
                              lg={1}
                              xl={1}
                              alignItems={'center'}
                              display="flex"
                            >
                              <IconButton
                                color="error"
                                onClick={() => handleRemoveNewBreak(index)}
                              >
                                <img src={DeleteIconStaff} alt="delete-icon" />
                              </IconButton>
                            </Grid>
                          </Grid>
                        </Paper>
                      </div>
                    ))}
                </div>
              </div>
            </PrimaryOffCanvas>
            {/* <div className="btn-container btn-gap flex">
        <button className="btn btn-outline-primary btn-small">
          <img src={AddIcon} alt="add-icon" />
          <span>Week</span>
        </button>
        <button className="btn btn-outline-danger btn-small">
          <img src={DeleteIconStaff} alt="delete-icon" />
          <span>Week</span>
        </button>
      </div> */}
          </div>
        </>
      )}
    </>
  );
};
