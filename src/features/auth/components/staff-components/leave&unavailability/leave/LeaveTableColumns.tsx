import PendingIcon from '@/assets/pending-leave.svg';
import DeclinedIcon from '@/assets/unavailability-request-icons/declineRequest.svg';
import ApprovedIcon from '@/assets/approve-leave.svg';
import AttachmentIcon from '@/assets/AttachmentIcon.svg';

import { capitalizeFirstLetter } from '@/utils/format';
import { convertTo12Hour } from '@/features/staff/leave/myleave/utils/unavailability-columns';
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
export function calculateLeaveDuration(start: string, end: string): number {
  if (!start || !end) return 0;

  const startDate = new Date(start);
  const endDate = new Date(end);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return 0;

  const timeDifference = endDate.getTime() - startDate.getTime();

  const daysDifference = Math.ceil(timeDifference / (1000 * 60 * 60 * 24)) + 1;

  return daysDifference;
}
export const LeaveColumnsStaff: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'leaveEndDate',
    label: 'Date',
    sortable: false,
    customRender: (row) =>
      formatLeaveDates(row.leaveStartDate, row.leaveEndDate),
  },
  {
    id: 'leaveDuration',
    label: 'Duration',
    sortable: false,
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
    sortable: false,

    customRender: (row) =>
      row?.paidLength ? <p>{row?.paidLength} hours</p> : <p>-</p>,
  },
  {
    id: 'leaveType',
    sortable: false,
    label: 'Leave Type',
    customRender: (row) =>
      row?.leaveType ? <p>{capitalizeFirstLetter(row.leaveType)}</p> : <p>-</p>,
  },
  {
    id: 'leaveStatus',
    label: 'Status',
    sortable: false,

    customRender: (row) => {
      const status = row?.leaveStatus?.toLowerCase();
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
