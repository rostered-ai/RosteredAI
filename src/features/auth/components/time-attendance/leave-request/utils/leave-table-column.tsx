import { convertTo12Hour } from '@/features/staff/leave/myleave/utils/unavailability-columns';
import { getRelativeColor } from '@/utils/utility';
import { Tooltip } from '@mui/material';
function formatLeaveDates(start: string, end: string): string {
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
function calculateLeaveDuration(start: string, end: string): number {
  if (!start || !end) return 0;

  const startDate = new Date(start);
  const endDate = new Date(end);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return 0;

  const timeDifference = endDate.getTime() - startDate.getTime();

  const daysDifference = Math.ceil(timeDifference / (1000 * 60 * 60 * 24)) + 1;

  return daysDifference;
}
export const pendingLeaveColumnOptions: {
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
    id: 'leaveEndDate',
    label: 'Date',
    sortable: true,
    customRender: (row) =>
      formatLeaveDates(row.leaveStartDate, row.leaveEndDate),
  },
  {
    id: 'areaLocation',
    label: 'Area/Location',
    sortable: true,

    customRender: (row) =>
      row?.areaLocation ? (
        <p
          style={{
            backgroundColor: getRelativeColor('#8E8EFF'),
            padding: '4px 8px',
            borderLeft: `3px solid #8E8EFF`,
            fontSize: '14px',
            color: '#222',
            fontWeight: 500,
            wordBreak: 'break-all',
            whiteSpace: 'normal',
          }}
          className="max-w-36"
          title={row.areaLocation}
        >
          {row.areaLocation}
        </p>
      ) : (
        <p>-</p>
      ),
  },
  {
    id: 'leaveDuration',
    label: 'Duration',
    sortable: true,
    customRender: (row) => {
      if (!row?.leaveDuration) return <p>-</p>;

      const duration = calculateLeaveDuration(
        row.leaveStartDate,
        row.leaveEndDate,
      );
      if (duration === 0) return <p>-</p>;
      if (row?.leaveDuration === 'part') {
        return (
          <p>
            <p className="whitespace-nowrap">
              {convertTo12Hour(row.leaveHoursFrom, row.leaveHoursTo)}
            </p>
          </p>
        );
      }

      return (
        <p>
          {duration} {duration === 1 ? 'day' : 'days'}
        </p>
      );
    },
  },
  {
    id: 'paidLength',
    label: 'Paid Length',
    sortable: true,

    customRender: (row) =>
      row?.paidLength ? <p>{row?.paidLength}hrs</p> : <p>-</p>,
  },

  {
    id: 'leaveType',
    sortable: true,
    label: 'Leave Type',
    customRender: (row) => (row?.leaveType ? <p>{row.leaveType}</p> : <p>-</p>),
  },
  {
    id: 'alerts',
    label: 'Alerts',
    sortable: true,

    customRender: (row) => (row?.alerts ? <p>{row?.alerts}</p> : <p>-</p>),
  },
];

export const leaveBreakdownColumnOptions: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'leaveDate',
    label: 'Date',
    sortable: false,
    customRender: (row) => formatLeaveDates(row.leaveDate, row.leaveDate),
  },
  {
    id: 'leaveHoursFrom',
    label: 'Duration',
    sortable: false,
    customRender: (row) => {
      if (row?.leaveTime) {
        return <p>{row?.leaveTime} hrs</p>;
      }

      return (
        <p className="whitespace-nowrap">
          {convertTo12Hour(row.leaveHoursFrom, row.leaveHoursTo)}
        </p>
      );
    },
  },
  {
    id: 'area',
    label: 'Area',
    sortable: false,

    customRender: (row) =>
      row?.area ? (
        <p
          style={{
            backgroundColor: getRelativeColor('#8E8EFF'),
            padding: '4px 8px',
            borderLeft: `3px solid #8E8EFF`,
            fontSize: '14px',
            color: '#222',
            fontWeight: 500,
          }}
          className="max-w-36 whitespace-pre-wrap "
          title={row.area}
        >
          {row.area}
        </p>
      ) : (
        <p>-</p>
      ),
  },
  {
    id: 'use',
    label: 'Use',
    sortable: false,

    customRender: (row) => (row?.leaveTime ? <p>Hours</p> : <p>Times</p>),
  },
];

export const leaveHistoryColumnOptions: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'leaveType',
    sortable: false,
    label: 'Leave Type',
    customRender: (row) => (row?.leaveType ? <p>{row.leaveType}</p> : <p>-</p>),
  },
  {
    id: 'leaveEndDate',
    label: 'Dates',
    sortable: true,
    customRender: (row) =>
      formatLeaveDates(row.leaveStartDate, row.leaveEndDate),
  },
  {
    id: 'leaveDuration',
    label: 'Duration',
    sortable: true,
    customRender: (row) => {
      if (!row?.leaveDuration) return <p>-</p>;

      const duration = calculateLeaveDuration(
        row.leaveStartDate,
        row.leaveEndDate,
      );
      if (duration === 0) return <p>-</p>;
      if (row?.leaveDuration === 'part') {
        return (
          <p>
            <p className="whitespace-nowrap">
              {convertTo12Hour(row.leaveHoursFrom, row.leaveHoursTo)}
            </p>
          </p>
        );
      }

      return (
        <p>
          {duration} {duration === 1 ? 'day' : 'days'}
        </p>
      );
    },
  },
  {
    id: 'paidLength',
    label: 'Paid Length',
    sortable: true,

    customRender: (row) =>
      row?.paidLength ? <p>{row?.paidLength}hrs</p> : <p>-</p>,
  },
  {
    id: 'leaveReason',
    label: 'Reason/Notes',
    sortable: false,

    customRender: (row) =>
      row?.leaveReason ? (
        <p className="whitespace-pre-wrap">{row?.leaveReason}</p>
      ) : (
        <p>-</p>
      ),
  },
];
