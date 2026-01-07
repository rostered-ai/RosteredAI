import { Menu, MenuItem } from '@mui/material';
import React, { useEffect, useState } from 'react';

import FilterCaret from '@/assets/FilterCaret.svg';
import { MuiDialog } from '@/components/ui/primary-mui-dialog';

import { useCustomDateSelect } from '../../../staff-components/reuseablestores';

interface AddUserDialogProps {
  open: boolean;
  onClose: () => void;
}
interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}
const CustomDateSelect: React.FC<AddUserDialogProps> = ({ open, onClose }) => {
  const { customDate, changeCustomDate } = useCustomDateSelect();
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: customDate?.startDate || null,
    endDate: customDate?.endDate || null,
  });

  const now = new Date();
  const currentMonthInit = now.getMonth();
  const currentYearInit = now.getFullYear();

  const [currentMonth, setCurrentMonth] = useState<number>(currentMonthInit);
  const [currentYear, setCurrentYear] = useState<number>(currentYearInit);

  const [nextMonth, setNextMonth] = useState<number>(
    currentMonthInit === 11 ? 0 : currentMonthInit + 1,
  );
  const [nextYear, setNextYear] = useState<number>(
    currentMonthInit === 11 ? currentYearInit + 1 : currentYearInit,
  );

  // MUI Menu anchor elements
  const [monthMenuAnchor, setMonthMenuAnchor] = useState<null | HTMLElement>(
    null,
  );
  const [yearMenuAnchor, setYearMenuAnchor] = useState<null | HTMLElement>(
    null,
  );
  const [nextMonthMenuAnchor, setNextMonthMenuAnchor] =
    useState<null | HTMLElement>(null);
  const [nextYearMenuAnchor, setNextYearMenuAnchor] =
    useState<null | HTMLElement>(null);

  const months: string[] = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const years: number[] = Array.from({ length: 50 }, (_, i) => 2020 + i);
  const dayHeaders: string[] = [
    'SUN',
    'MON',
    'TUE',
    'WED',
    'THU',
    'FRI',
    'SAT',
  ];

  useEffect(() => {
    setDateRange({
      startDate: customDate?.startDate || null,
      endDate: customDate?.endDate || null,
    });
  }, [customDate]);

  const getDaysInMonth = (month: number, year: number): number => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month: number, year: number): number => {
    return new Date(year, month, 1).getDay();
  };

  const handleDateClick = (day: number, month: number, year: number): void => {
    const clickedDate = new Date(year, month, day);

    if (!dateRange.startDate || (dateRange.startDate && dateRange.endDate)) {
      // If no start date or both dates are selected, set clicked date as start date
      setDateRange({
        startDate: clickedDate,
        endDate: null,
      });
    } else if (dateRange.startDate && !dateRange.endDate) {
      // If we have a start date but no end date
      if (clickedDate >= dateRange.startDate) {
        // If clicked date is after start date, set it as end date
        setDateRange({
          ...dateRange,
          endDate: clickedDate,
        });
      } else {
        // If clicked date is before start date, swap them
        setDateRange({
          startDate: clickedDate,
          endDate: dateRange.startDate,
        });
      }
    }
  };

  const isDateInRange = (day: number, month: number, year: number): boolean => {
    if (!dateRange.startDate) return false;
    const date = new Date(year, month, day);

    if (dateRange.startDate && dateRange.endDate) {
      return date >= dateRange.startDate && date <= dateRange.endDate;
    } else if (dateRange.startDate) {
      return date.getTime() === dateRange.startDate.getTime();
    }
    return false;
  };

  const isDateSelected = (
    day: number,
    month: number,
    year: number,
  ): boolean => {
    const date = new Date(year, month, day);

    const { startDate, endDate } = dateRange;

    return (
      (startDate instanceof Date && date.getTime() === startDate.getTime()) ||
      (endDate instanceof Date && date.getTime() === endDate.getTime())
    );
  };

  const renderCalendar = (
    month: number,
    year: number,
    isSecond: boolean = false,
  ) => {
    const daysInMonth = getDaysInMonth(month, year);
    const firstDay = getFirstDayOfMonth(month, year);
    const calendar: (number | null)[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      calendar.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      calendar.push(day);
    }

    // Add days from next month to fill the grid
    const remainingCells = 42 - calendar.length;
    for (let day = 1; day <= remainingCells; day++) {
      calendar.push(day);
    }

    return (
      <div className="date-range-month">
        <div className="date-range-day-group">
          {dayHeaders.map((day) => (
            <div key={day} className="date-range-day">
              {day.charAt(0)}
            </div>
          ))}
        </div>

        <div className="date-range-index-group">
          {calendar.map((day, index) => {
            if (day === null) {
              return <div key={day} className="date-range-index empty"></div>;
            }

            const isCurrentMonth =
              index >= firstDay && index < firstDay + daysInMonth;
            const isNextMonth = index >= firstDay + daysInMonth;
            const isPrevMonth = index < firstDay;

            let displayDay = day;
            let displayMonth = month;
            let displayYear = year;

            if (isPrevMonth) {
              const prevMonth = month === 0 ? 11 : month - 1;
              const prevYear = month === 0 ? year - 1 : year;
              const prevMonthDays = getDaysInMonth(prevMonth, prevYear);
              displayDay = prevMonthDays - firstDay + index + 1;
              displayMonth = prevMonth;
              displayYear = prevYear;
            } else if (isNextMonth) {
              displayDay = day;
              displayMonth = month === 11 ? 0 : month + 1;
              displayYear = month === 11 ? year + 1 : year;
            }

            const isInRange = isDateInRange(
              displayDay,
              displayMonth,
              displayYear,
            );
            const isSelected = isDateSelected(
              displayDay,
              displayMonth,
              displayYear,
            );

            return (
              <button
                key={index}
                onClick={() =>
                  handleDateClick(displayDay, displayMonth, displayYear)
                }
                className={`
                      date-range-index 
                      ${isCurrentMonth ? '' : 'text-gray-400'}
                      ${isSelected ? 'selected' : ''}
                      ${isInRange && !isSelected ? 'in-range' : ''}
                    `}
              >
                {displayDay}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const handleNavigation = (direction: 'prev' | 'next'): void => {
    if (direction === 'prev') {
      const isJanuary = currentMonth === 0;
      setCurrentMonth(isJanuary ? 11 : currentMonth - 1);
      setNextMonth(isJanuary ? 0 : currentMonth);
      if (isJanuary) {
        setCurrentYear(currentYear - 1);
        setNextYear(currentYear);
      }
    } else {
      const isDecember = nextMonth === 11;
      setCurrentMonth(nextMonth);
      setNextMonth(isDecember ? 0 : nextMonth + 1);
      if (isDecember) {
        setCurrentYear(nextYear);
        setNextYear(nextYear + 1);
      }
    }
  };

  const handleApply = (): void => {
    if (dateRange.startDate && dateRange.endDate) {
      console.log(dateRange);
      changeCustomDate({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      });
      handleClose();
    } else if (dateRange.startDate) {
      changeCustomDate({
        startDate: dateRange.startDate,
      });
      handleClose();
    } else {
      alert('Please select a date range');
    }
  };

  const handleCancel = (): void => {
    setDateRange({
      startDate: null,
      endDate: null,
    });
    handleClose();
  };

  const handleClose = () => {
    onClose();
    setDateRange({
      startDate: null,
      endDate: null,
    });
  };

  // Menu handlers
  const handleMonthMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMonthMenuAnchor(event.currentTarget);
  };

  const handleYearMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setYearMenuAnchor(event.currentTarget);
  };

  const handleNextMonthMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNextMonthMenuAnchor(event.currentTarget);
  };

  const handleNextYearMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNextYearMenuAnchor(event.currentTarget);
  };

  const handleMonthSelect = (monthIndex: number) => {
    setCurrentMonth(monthIndex);
    setMonthMenuAnchor(null);
  };

  const handleYearSelect = (year: number) => {
    setCurrentYear(year);
    setYearMenuAnchor(null);
  };

  const handleNextMonthSelect = (monthIndex: number) => {
    setNextMonth(monthIndex);
    setNextMonthMenuAnchor(null);
  };

  const handleNextYearSelect = (year: number) => {
    setNextYear(year);
    setNextYearMenuAnchor(null);
  };

  return (
    <MuiDialog
      className="dialog-md"
      title="Custom Date Range"
      open={open}
      onClose={handleClose}
      actions={[
        { label: 'Cancel', onClick: handleCancel, variant: 'dark' },
        {
          label: 'Apply Custom Date Range',
          onClick: handleApply,
          variant: 'primary',
        },
      ]}
    >
      <div className="custom-date-range">
        <p className="date-range-value">
          <span>
            {dateRange?.startDate
              ? dateRange.startDate.toLocaleDateString('en-GB')
              : 'Start date'}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M5 12H19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 5L19 12L12 19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>
            {dateRange?.endDate
              ? dateRange.endDate.toLocaleDateString('en-GB')
              : ' End date'}
          </span>
        </p>
        {/* Date Range Indicator */}
        {/* <div className="mb-4">
          <div className="flex items-center space-x-2 text-lg text-gray-600">
            <span>
              {dateRange?.startDate
                ? dateRange.startDate.toLocaleDateString('en-GB')
                : 'Start date'}
            </span>
            <img src={RightArrow} alt="" />
            <span>
              {dateRange?.endDate
                ? dateRange.endDate.toLocaleDateString('en-GB')
                : ' End date'}
            </span>
          </div>
        </div> */}

        <div className="date-range-calendar">
          <div className="date-range-calendar-filters">
            <div className="date-range-calendar-filter-col">
              <button
                onClick={() => handleNavigation('prev')}
                className="date-range-prev"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M15 18L9 12L15 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></path>
                </svg>
              </button>
              <div className="date-range-dropdowns">
                <button
                  onClick={handleMonthMenuOpen}
                  className="date-range-selectbox"
                >
                  <span>{months[currentMonth]}</span>
                  <img src={FilterCaret} alt="" className="" />
                </button>
                <Menu
                  anchorEl={monthMenuAnchor}
                  open={Boolean(monthMenuAnchor)}
                  onClose={() => setMonthMenuAnchor(null)}
                  PaperProps={{
                    style: {
                      maxHeight: 200,
                    },
                  }}
                  sx={{
                    '& .MuiPaper-root': {
                      borderRadius: '12px',
                      width: monthMenuAnchor
                        ? `${monthMenuAnchor.offsetWidth}px`
                        : 'auto',
                      minWidth: monthMenuAnchor
                        ? `${monthMenuAnchor.offsetWidth > 120 ? monthMenuAnchor.offsetWidth : 120}px`
                        : 'auto',
                      boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
                      maxHeight: '300px',
                      overflowY: 'auto',
                      '&::-webkit-scrollbar': {
                        width: '4px', // Set scrollbar width
                      },
                      '&::-webkit-scrollbar-thumb': {
                        backgroundColor: '#ccc', // Set scrollbar thumb color
                        borderRadius: '10px', // Make thumb rounded
                      },
                      '&::-webkit-scrollbar-thumb:hover': {
                        backgroundColor: '#aaa', // Change color on hover
                      },
                      scrollbarWidth: 'thin', // For Firefox
                    },
                    '& .MuiMenu-list': {
                      padding: '0',
                    },
                    marginTop: '8px',
                  }}
                  transitionDuration={0}
                >
                  {months.map((monthName, index) => (
                    <MenuItem
                      key={index}
                      onClick={() => handleMonthSelect(index)}
                      selected={index === currentMonth}
                    >
                      {monthName}
                    </MenuItem>
                  ))}
                </Menu>

                <button
                  onClick={handleYearMenuOpen}
                  className="date-range-selectbox"
                >
                  <span>{currentYear}</span>
                  <img src={FilterCaret} alt="" className="" />
                </button>
                <Menu
                  anchorEl={yearMenuAnchor}
                  open={Boolean(yearMenuAnchor)}
                  onClose={() => setYearMenuAnchor(null)}
                  PaperProps={{
                    style: {
                      maxHeight: 200,
                    },
                  }}
                  sx={{
                    '& .MuiPaper-root': {
                      borderRadius: '12px',
                      width: yearMenuAnchor
                        ? `${yearMenuAnchor.offsetWidth}px`
                        : 'auto',
                      minWidth: yearMenuAnchor
                        ? `${yearMenuAnchor.offsetWidth > 80 ? yearMenuAnchor.offsetWidth : 80}px`
                        : 'auto',
                      boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
                      maxHeight: '300px',
                      overflowY: 'auto',
                      '&::-webkit-scrollbar': {
                        width: '4px', // Set scrollbar width
                      },
                      '&::-webkit-scrollbar-thumb': {
                        backgroundColor: '#ccc', // Set scrollbar thumb color
                        borderRadius: '10px', // Make thumb rounded
                      },
                      '&::-webkit-scrollbar-thumb:hover': {
                        backgroundColor: '#aaa', // Change color on hover
                      },
                      scrollbarWidth: 'thin', // For Firefox
                    },
                    '& .MuiMenu-list': {
                      padding: '0',
                    },
                    marginTop: '8px',
                  }}
                  transitionDuration={0}
                >
                  {years.map((yearOption) => (
                    <MenuItem
                      key={yearOption}
                      onClick={() => handleYearSelect(yearOption)}
                      selected={yearOption === currentYear}
                    >
                      {yearOption}
                    </MenuItem>
                  ))}
                </Menu>
              </div>
            </div>

            <div className="date-range-calendar-filter-col">
              <div className="date-range-dropdowns">
                <button
                  onClick={handleNextMonthMenuOpen}
                  className="date-range-selectbox"
                >
                  <span>{months[nextMonth]}</span>
                  <img src={FilterCaret} alt="" className="" />
                </button>
                <Menu
                  anchorEl={nextMonthMenuAnchor}
                  open={Boolean(nextMonthMenuAnchor)}
                  onClose={() => setNextMonthMenuAnchor(null)}
                  PaperProps={{
                    style: {
                      maxHeight: 200,
                    },
                  }}
                  sx={{
                    '& .MuiPaper-root': {
                      borderRadius: '12px',
                      width: nextMonthMenuAnchor
                        ? `${nextMonthMenuAnchor.offsetWidth}px`
                        : 'auto',
                      minWidth: nextMonthMenuAnchor
                        ? `${nextMonthMenuAnchor.offsetWidth > 120 ? nextMonthMenuAnchor.offsetWidth : 120}px`
                        : 'auto',
                      boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
                      maxHeight: '300px',
                      overflowY: 'auto',
                      '&::-webkit-scrollbar': {
                        width: '4px', // Set scrollbar width
                      },
                      '&::-webkit-scrollbar-thumb': {
                        backgroundColor: '#ccc', // Set scrollbar thumb color
                        borderRadius: '10px', // Make thumb rounded
                      },
                      '&::-webkit-scrollbar-thumb:hover': {
                        backgroundColor: '#aaa', // Change color on hover
                      },
                      scrollbarWidth: 'thin', // For Firefox
                    },
                    '& .MuiMenu-list': {
                      padding: '0',
                    },
                    marginTop: '8px',
                  }}
                  transitionDuration={0}
                >
                  {months.map((monthName, index) => (
                    <MenuItem
                      key={index}
                      onClick={() => handleNextMonthSelect(index)}
                      selected={index === nextMonth}
                    >
                      {monthName}
                    </MenuItem>
                  ))}
                </Menu>

                <button
                  onClick={handleNextYearMenuOpen}
                  className="date-range-selectbox"
                >
                  <span>{nextYear}</span>
                  <img src={FilterCaret} alt="" className="" />
                </button>
                <Menu
                  anchorEl={nextYearMenuAnchor}
                  open={Boolean(nextYearMenuAnchor)}
                  onClose={() => setNextYearMenuAnchor(null)}
                  PaperProps={{
                    style: {
                      maxHeight: 200,
                    },
                  }}
                  sx={{
                    '& .MuiPaper-root': {
                      borderRadius: '12px',
                      width: nextYearMenuAnchor
                        ? `${nextYearMenuAnchor.offsetWidth}px`
                        : 'auto',
                      minWidth: nextYearMenuAnchor
                        ? `${nextYearMenuAnchor.offsetWidth > 80 ? nextYearMenuAnchor.offsetWidth : 80}px`
                        : 'auto',
                      boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
                      maxHeight: '300px',
                      overflowY: 'auto',
                      '&::-webkit-scrollbar': {
                        width: '4px', // Set scrollbar width
                      },
                      '&::-webkit-scrollbar-thumb': {
                        backgroundColor: '#ccc', // Set scrollbar thumb color
                        borderRadius: '10px', // Make thumb rounded
                      },
                      '&::-webkit-scrollbar-thumb:hover': {
                        backgroundColor: '#aaa', // Change color on hover
                      },
                      scrollbarWidth: 'thin', // For Firefox
                    },
                    '& .MuiMenu-list': {
                      padding: '0',
                    },
                    marginTop: '8px',
                  }}
                  transitionDuration={0}
                >
                  {years.map((yearOption) => (
                    <MenuItem
                      key={yearOption}
                      onClick={() => handleNextYearSelect(yearOption)}
                      selected={yearOption === nextYear}
                    >
                      {yearOption}
                    </MenuItem>
                  ))}
                </Menu>
              </div>
              <button
                onClick={() => handleNavigation('next')}
                className="date-range-next"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M9 18L15 12L9 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></path>
                </svg>
              </button>
            </div>
          </div>
          {/* Calendar Grid */}
          <div className="date-range-month-group">
            {renderCalendar(currentMonth, currentYear, false)}
            {renderCalendar(nextMonth, nextYear, true)}
          </div>
        </div>
      </div>
    </MuiDialog>
  );
};

export default CustomDateSelect;
