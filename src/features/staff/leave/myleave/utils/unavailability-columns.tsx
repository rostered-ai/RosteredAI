/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */

import { Tooltip } from '@mui/material';
import DeclinedIcon from '@/assets/unavailability-request-icons/declineRequest.svg';
import ApprovedIcon from '@/assets/approve-leave.svg';
import AttachmentIcon from '@/assets/AttachmentIcon.svg';
import PendingIcon from '@/assets/pending-leave.svg';
import { sortWeekdays } from '@/utils/format';
import { calculateLeaveDuration } from './myleave-columns';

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
const dateFormat = (data: string) => {
  const date = new Date(data);

  const formatted = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  return formatted;
};

export const unavailabilityColumn: {
  id: any;
  label: string;
  sortable?: boolean;

  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'endDate',
    label: 'Period',
    sortable: true,
    customRender: (row) =>
      `${formatLeaveDates(row.startDate, row.endDate)} ${row.isOngoing ? '(Ongoing)' : ''}`,
  },
  {
    id: 'createdDate',
    label: 'Request Date',
    sortable: true,
    customRender: (row) => formatLeaveDates(row.createdDate, row.createdDate),
  },
  {
    id: 'startTime',
    label: 'Times',
    sortable: true,

    customRender: (row) => {
      const duration = calculateLeaveDuration(row.startDate, row.endDate);

      return (
        // <p className="whitespace-nowrap">
        //   {row.isFullDay ? (
        //     <p>
        //       {duration} {duration === 1 ? 'day' : 'days'}
        //     </p>
        //   ) : (
        //     (convertTo12Hour(row.startTime, row.endTime) ?? <p>All Day</p>)
        //   )}{' '}
        //   {}
        // </p>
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
    sortable: true,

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
    sortable: true,

    customRender: (row) => {
      const status = row?.status?.toLowerCase();
      if (status === 'pending') {
        return (
          <span
            className="flex items-center gap-1 rounded-full  border bg-[#FFF2E7] px-1 w-fit text-sm text-orange"
            style={{
              borderColor: '#FFC18D',
            }}
          >
            <img src={PendingIcon} alt="" className="size-4" />{' '}
            <span className="hidden md:block">Pending Request</span>{' '}
            <span className="md:hidden">Pending</span>
          </span>
        );
      }
      if (status === 'approved') {
        return (
          <span
            className="flex items-center gap-1 rounded-full  border bg-[#E1FFD7] px-1 w-fit text-sm text-[#16C47F]"
            style={{
              borderColor: '#16C47F',
            }}
          >
            <img src={ApprovedIcon} alt="" className="size-4" />
            <span className="hidden md:block"> Approved Request</span>{' '}
            <span className="md:hidden">Approved</span>
          </span>
        );
      }
      if (status === 'declined') {
        return (
          <span
            className="flex items-center gap-1 rounded-full w-fit px-1 border bg-[#FFF5F7]  text-sm text-[#FF204E]"
            style={{
              borderColor: '#FF204E',
            }}
          >
            <img src={DeclinedIcon} alt="" className="size-4" />
            <span className="hidden md:block">Declined Request</span>{' '}
            <span className="md:hidden">Declined</span>
          </span>
        );
      }
      return <span>-</span>;
    },
  },
  {
    id: 'reason',
    label: 'Reason',
    sortable: true,

    customRender: (row) =>
      row?.reason || row.attachmentPath ? (
        <div className="flex gap-1 items-center">
          {row.reason && (
            <div
              className="flex "
              style={{
                maxWidth: '180px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',

                whiteSpace: 'nowrap',
              }}
            >
              <p className="truncate" title={row.reason}>
                {row.reason}
              </p>
            </div>
          )}
          {row?.attachmentPath && (
            <div className="flex w-full">
              {row?.attachmentPath
                ?.split(',')
                ?.map((i: string, idx: number) => (
                  <a
                    key={idx}
                    className="min-w-4"
                    href={i}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <img src={AttachmentIcon} alt="attachment" />
                  </a>
                ))}
            </div>
          )}
        </div>
      ) : (
        <p>-</p>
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
