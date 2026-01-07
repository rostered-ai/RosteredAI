/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */

import { sortWeekdays } from '@/utils/format';

export function formatLeaveDates(start: string, end: string): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  };
  if (!start || !end) return '';

  const startDate = new Date(start);
  const endDate = new Date(end);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return '';

  const startStr = startDate.toLocaleDateString('en-US', options);
  const endStr = endDate.toLocaleDateString('en-US', options);

  // If start and end dates are the same, display only start date
  if (startDate.toDateString() === endDate.toDateString()) {
    return startStr;
  }

  return `${startStr} - ${endStr}`;
}

export function convertTo12Hour(
  startTime: string,
  endTime: string,
): string | null {
  const convert = (time: string) => {
    if (!time) return null; // If time is not provided, return null
    const [hours, minutes] = time.split(':');
    let hour12 = parseInt(hours, 10);
    const period = hour12 >= 12 ? 'PM' : 'AM';
    hour12 = hour12 % 12 || 12; // Convert 0 or 12 to 12
    return `${hour12}:${minutes} ${period}`;
  };

  const start = convert(startTime);
  const end = convert(endTime);

  if (start && end) {
    return `${start} - ${end}`;
  } else if (start) {
    return start;
  } else if (end) {
    return end;
  } else {
    return null; // No valid time provided
  }
}


export const UnavailabilityColumn: {
  id: any;
  label: string;
  sortable?: boolean;

  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'endDate',
    label: 'Period',
    sortable: false,
    customRender: (row) =>
      `${formatLeaveDates(row.startDate, row.endDate)} ${row.isOngoing ? '(Ongoing)' : ''}`,
  },

  {
    id: 'startTime',
    label: 'Time',
    sortable: false,

    customRender: (row) => {
      return (
        <p className="whitespace-nowrap">
          {row.startTime && row.endTime
            ? row.isFullDay
              ? 'All day'
              : convertTo12Hour(row.startTime, row.endTime)
            : row?.isRepeatsWeekly
              ? `${row?.repeatDays?.split(',').length} ${row?.repeatDays?.split(',').length > 1 ? 'days' : 'day'}`
              : 'All day'}
        </p>
      );
    },
  },

  {
    id: 'repeatDays',
    label: 'Repeats',
    sortable: false,

    customRender: (row) =>
      row?.isRepeatsWeekly === true ? (
        <div>
          <span className="text-sm text-gray-500">Weekly</span>
          <p>{sortWeekdays(row?.repeatDays)}</p>
        </div>
      ) : (
        <p>Once off</p>
      ),
  },
  {
    id: 'status',
    label: 'Status',
    sortable: false,

    customRender: (row) => {
      const status = row?.status?.toLowerCase();
      if (status === 'pending') {
        return (
          <span className="flex items-center w-fit gap-1 rounded-full   border border-yellow bg-white px-3 py-1  text-sm text-yellow">
            <span className="">Pending</span>
          </span>
        );
      }
      if (status === 'approved') {
        return (
          <span
            className="flex items-center w-fit gap-1 rounded-full   border bg-white px-3 py-1 text-sm text-[#16C47F]"
            style={{
              borderColor: '#16C47F',
            }}
          >
            <span className="">Approved</span>
          </span>
        );
      }
      if (status === 'declined') {
        return (
          <span
            className="flex items-center w-fit gap-1 rounded-full px-3 py-1 border   text-sm text-[#FF204E]"
            style={{
              borderColor: '#FF204E',
            }}
          >
            <span className="">Declined</span>
          </span>
        );
      }
      return <span>-</span>;
    },
  },
];
