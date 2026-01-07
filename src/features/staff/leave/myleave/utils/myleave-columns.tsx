import PendingIcon from '@/assets/pending-leave.svg';
import DeclinedIcon from '@/assets/unavailability-request-icons/declineRequest.svg';
import ApprovedIcon from '@/assets/approve-leave.svg';
import AttachmentIcon from '@/assets/AttachmentIcon.svg';

import { capitalizeFirstLetter } from '@/utils/format';
import { convertTo12Hour } from './unavailability-columns';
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
export const LeaveColumns: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'leaveEndDate',
    label: 'Date',
    sortable: true,
    customRender: (row) =>
      formatLeaveDates(row.leaveStartDate, row.leaveEndDate),
  },
  {
    id: 'createdDate',
    label: 'Request Date',
    sortable: true,
    customRender: (row) => formatLeaveDates(row.createdDate, row.createdDate),
  },
  {
    id: 'leaveStatus',
    label: 'Status',
    sortable: true,

    customRender: (row) => {
      const status = row?.leaveStatus?.toLowerCase();
      if (status === 'pending') {
        return (
          <span
            className="flex items-center w-fit gap-1 rounded-full md:min-w-[140px]  border bg-[#FFF2E7] px-1 xl:w-fit text-sm text-orange"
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
            className="flex items-center w-fit gap-1 rounded-full md:min-w-[150px]  border bg-[#E1FFD7] px-1 2xl:w-fit text-sm text-[#16C47F]"
            style={{
              borderColor: '#16C47F',
            }}
          >
            <img src={ApprovedIcon} alt="" className="size-4" />{' '}
            <span className="hidden md:block"> Approved Request</span>{' '}
            <span className="md:hidden">Approved</span>
          </span>
        );
      }
      if (status === 'declined') {
        return (
          <span
            className="flex items-center w-fit gap-1 rounded-full  px-1 border bg-[#FFF5F7]  text-sm text-[#FF204E]"
            style={{
              borderColor: '#FF204E',
            }}
          >
            <img src={DeclinedIcon} alt="" className="size-4" />{' '}
            <span className="hidden md:block">Declined Request</span>{' '}
            <span className="md:hidden ">Declined</span>
          </span>
        );
      }
      return <span>-</span>;
    },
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
    id: 'leaveType',
    sortable: true,
    label: 'Leave Type',
    customRender: (row) =>
      row?.leaveType ? <p>{capitalizeFirstLetter(row.leaveType)}</p> : <p>-</p>,
  },
  {
    id: 'leaveReason',
    label: 'Reason',
    sortable: true,

    customRender: (row) =>
      row?.leaveReason ? (
        <div className="flex gap-1 items-center">
          <div
            className="flex "
            style={{
              maxWidth: '180px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',

              whiteSpace: 'nowrap',
            }}
          >
            <p className="truncate" title={row.leaveReason}>
              {row.leaveReason}
            </p>{' '}
          </div>

          {row?.attachment && (
            <div className="flex w-full">
              {row?.attachment?.split(',')?.map((i: string, idx: number) => (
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
