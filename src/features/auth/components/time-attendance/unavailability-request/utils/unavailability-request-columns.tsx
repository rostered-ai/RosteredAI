/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */

import { sortWeekdays } from '@/utils/format';
import { Tooltip } from '@mui/material';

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
// function calculateLeaveDuration(start: string, end: string): number {
//   if (!start || !end) return 0;

//   const startDate = new Date(start);
//   const endDate = new Date(end);

//   if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return 0;

//   const timeDifference = endDate.getTime() - startDate.getTime();

//   const daysDifference = Math.ceil(timeDifference / (1000 * 60 * 60 * 24)) + 1;

//   return daysDifference;
// }
export function convertTo12Hour(
  startTime: string,
  endTime: string,
): string | null {
  const convert = (time: string) => {
    if (!time) return null; // If time is not provided, return null
    const [hours, minutes] = time?.split(':');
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
const dateFormat = (data: string) => {
  const date = new Date(data);

  const formatted = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  return formatted;
};

export const unavailabilityColumnOptions: {
  id: any;
  label: string;
  sortable?: boolean;

  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'firstName',
    label: 'Name',
    sortable: true,
    customRender: (row) => {
      const fullName = `${row.firstName} ${row.lastName}`;

      // Create a temporary element to measure text width
      const canvas = document.createElement('canvas');
      const ctx: any = canvas.getContext('2d');
      const textWidth = ctx.measureText(fullName).width;

      const nameDiv = (
        <div
          className="flex gap-1"
          style={{
            maxWidth: '200px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          <p className="truncate">{row.firstName}</p>
          <p className="truncate">{row.lastName}</p>
        </div>
      );

      // Only apply tooltip if text width exceeds 200px
      return textWidth > 200 ? (
        <Tooltip title={fullName} arrow>
          {nameDiv}
        </Tooltip>
      ) : (
        nameDiv
      );
    },
  },
  {
    id: 'endDate',
    label: 'Period',
    sortable: true,
    customRender: (row) =>
      `${formatLeaveDates(row.startDate, row.endDate)} ${row.isOngoing ? '(Ongoing)' : ''}`,
  },
  {
    id: 'startTime',
    label: 'Times',
    sortable: true,

    customRender: (row) => (
      <p className="whitespace-nowrap">
        {row.startTime && row.endTime
          ? row.isFullDay
            ? 'All day'
            : convertTo12Hour(row.startTime, row.endTime)
          : row?.isRepeatsWeekly
            ? `${row?.repeatDays?.split(',').length} ${row?.repeatDays?.split(',').length > 1 ? 'days' : 'day'}`
            : 'All day'}
      </p>
    ),
  },

  {
    id: 'repeatDays',
    label: 'Repeat',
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
];

export const unavailabilityHistoryColumnOptions: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'startDate',
    label: 'Start Date',
    sortable: false,

    customRender: (row) =>
      row.startDate ? dateFormat(row.startDate) : <p>-</p>,
  },
  {
    id: 'endDate',
    label: 'endDate',
    sortable: true,
    customRender: (row) => (row.endDate ? dateFormat(row.endDate) : <p>-</p>),
  },
  {
    id: 'startTime',
    label: 'Start Time',
    sortable: true,

    customRender: (row) => (
      <p className="whitespace-nowrap">
        {convertTo12Hour(row.startTime, '') ?? <p>-</p>}
      </p>
    ),
  },

  {
    id: 'endTime',
    label: 'End Time',
    sortable: true,

    customRender: (row) => (
      <p className="whitespace-nowrap">
        {convertTo12Hour(row.endTime, '') ?? <p>-</p>}
      </p>
    ),
  },
  {
    id: 'reason',
    label: 'Reason / Notes',
    sortable: false,
    customRender: (row) => row.reason || <p>-</p>,
  },
];
