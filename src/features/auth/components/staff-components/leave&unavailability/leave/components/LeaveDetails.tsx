import { Grid2 as Grid } from '@mui/material';
import { ChevronRight, ChevronDown, AlertCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';

import ApprovedIcon from '@/assets/approveIcon.svg';
import AttachedIcon from '@/assets/unavailability-request-icons/attachedIcon.svg';
import CheckApproved from '@/assets/unavailability-request-icons/check-approved.svg';
import LeaveHoursIcon from '@/assets/unavailability-request-icons/leave-hours.svg';
import LeaveTypeIcon from '@/assets/unavailability-request-icons/leave-type.svg';
import ReasonIcon from '@/assets/unavailability-request-icons/reasonIcon.svg';
import UnavailableDateIcon from '@/assets/unavailability-request-icons/unavailableDateIcon.svg';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { Spinner } from '@/components/ui/spinner';
import { calculateLeaveDuration } from '@/features/staff/leave/myleave/utils/myleave-columns';
import { getData } from '@/services/apiservices';
import {
  LeaveRequest,
  leaveRequestBreakDown,
} from '@/types/leave-request-types';
import {
  convertTo12Hour,
  formatLeaveDates,
} from '@/features/auth/components/time-attendance/unavailability-request/utils/unavailability-request-columns';
import { formatToCustomDate } from '@/features/auth/components/time-attendance/leave-request/utils/validateLeaveForm';
import { leaveBreakdownColumnOptions } from '@/features/auth/components/time-attendance/leave-request/utils/leave-table-column';

const checks = [
  'Giselle Hudson Has Sufficient Balance',
  'No Conflicting Events',
  'No Conflicting Schedules',
  'No Conflicting Blackout Periods',
  'No Discouraged Leave Dates',
  'Payable Hours Match Expected Hours',
];
const LeaveDetails: React.FC<{ data: LeaveRequest }> = ({ data }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [leaveDetails, setLeaveDetails] = useState<any>(null);
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [open, setOpen] = useState(false);
  const [orderBy, setOrderBy] =
    useState<keyof leaveRequestBreakDown>('leaveDate');
  const [leaveBalance, setLeaveBalance] = useState<string>('');
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const responseDetails: any = await getData(
          'staff',
          `/api/LeaveRequest/leave-request-details-list?Id=${data?.tblLeaveRequestId}`,
        );
        setLeaveDetails(responseDetails);
        const responseBalance: any = await getData(
          'staff',
          `/api/LeaveRequest/get-leave-balance?staffId=${data.tblStaffId}`,
        );
        setLeaveBalance(responseBalance?.currentBalance?.balance);
        setLoading(false);
      } catch (error) {
        setLoading(false);
        console.error('Error fetching areas:', error);
      }
    };
    fetchData();
  }, [data]);

  const handleRequestSort = (property: keyof leaveRequestBreakDown) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const HoursDisplay = (data: any) => {
    const duration = calculateLeaveDuration(
      data?.leaveStartDate,
      data?.leaveEndDate,
    );
    if (data?.leaveDuration === 'part') {
      return (
        <p>
          <p className="whitespace-nowrap">
            {convertTo12Hour(data?.leaveHoursFrom, data?.leaveHoursTo)}
          </p>
        </p>
      );
    }

    return (
      <p>
        {duration} {duration === 1 ? 'day' : 'days'}
      </p>
    );
  };

  return (
    <div className="unavailability-details-tab">
      {loading ? (
        <Spinner />
      ) : (
        <>
          {' '}
          <div className="flex w-full justify-between">
            <h5 className="unavailability-details-tab-title">Leave Details</h5>
            <div className="flex flex-col items-end">
              <p className="text-lg font-bold">
                {leaveBalance} <span className="text-xs font-normal">h</span>
              </p>
              <p className="-mt-2 text-xs font-normal">Leave Balance</p>
            </div>
          </div>
          {data?.leaveStatus === 'pending' && (
            <div
              className="mt-4  cursor-pointer rounded-xl bg-[#ecfff7] p-3 transition"
              onClick={() => setOpen(!open)}
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 py-0.5">
                  <img src={ApprovedIcon} alt="" />
                  <span className="text-sm font-bold text-green">
                    {checks.length}/{checks.length} Checks Passing
                  </span>
                </div>
                {open ? (
                  <ChevronDown className="size-5 text-green" />
                ) : (
                  <ChevronRight className="size-5 text-green" />
                )}
              </div>

              {/* Expanded list */}
              {open && (
                <div className="mt-3 space-y-2 ">
                  {checks.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <img src={ApprovedIcon} alt="" />
                      <span className="text-sm ">{item}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {data?.leaveStatus === 'declined' && (
            <div className="mt-4 rounded-lg border-2 border-primaryRed bg-lightRed p-3.5">
              <div className="flex items-start space-x-3">
                {/* Warning Icon */}
                <AlertCircle className="mt-1 size-5 text-primaryRed" />

                {/* Content */}
                <div className="flex-1">
                  <h3 className="mb-1 text-sm font-medium">Declined Request</h3>
                  <p className=" text-sm">
                    Declined by {leaveDetails?.modifiedUser} on{' '}
                    {formatToCustomDate(leaveDetails?.modifiedDate)}
                  </p>
                  <p className="text-sm">
                    {data.leaveReason || 'No reason provided'}
                  </p>
                </div>
              </div>
            </div>
          )}
          {data?.leaveStatus === 'approved' && (
            <div className="mt-4 rounded-lg border-2 border-green bg-lightGreen p-3">
              <div className="flex items-start space-x-3">
                {/* Warning Icon */}
                <img src={CheckApproved} className="mt-1 size-5" alt="" />

                {/* Content */}
                <div className="flex-1 ">
                  <p className=" text-sm font-medium">Approved Request</p>
                  <span className="font-dm text-sm">
                    Approved by {leaveDetails?.modifiedUser} on{' '}
                    {formatToCustomDate(leaveDetails?.modifiedDate)}
                  </span>
                </div>
              </div>
            </div>
          )}
          <div className="unavailability-details-table">
            <table>
              <tbody>
                <tr>
                  <th>
                    <div className="unavailability-details-icon-title">
                      <img src={UnavailableDateIcon} alt="" />
                      <span>Leave Date</span>
                    </div>
                  </th>
                  <td>
                    {formatLeaveDates(
                      leaveDetails?.leaveStartDate,
                      leaveDetails?.leaveEndDate,
                    )}{' '}
                  </td>
                </tr>
                <tr>
                  <th>
                    <div className="unavailability-details-icon-title">
                      <img src={LeaveTypeIcon} alt="" />
                      <span>Leave Type</span>
                    </div>
                  </th>
                  <td>{data.leaveType}</td>
                </tr>
                <tr>
                  <th>
                    <div className="unavailability-details-icon-title">
                      <img src={LeaveHoursIcon} alt="" />
                      <span>Leave Hours</span>
                    </div>
                  </th>

                  <td className="flex items-center gap-1">
                    {HoursDisplay(leaveDetails)}{' '}
                    {leaveDetails?.totalLeaveHours
                      ? ` (${leaveDetails?.totalLeaveHours}hrs)`
                      : ''}
                  </td>
                </tr>
                <tr>
                  <th>
                    <div className="unavailability-details-icon-title">
                      <img src={ReasonIcon} alt="" />
                      <span>
                        Reason{' '}
                        {leaveDetails?.files?.length > 0
                          ? `& Attachment (2)`
                          : '(1)'}{' '}
                      </span>
                    </div>
                  </th>
                  <td className="max-w-xs">
                    <p className="truncate">
                      {leaveDetails?.leaveReason || 'No reason provided'}
                    </p>

                    {leaveDetails?.files?.map((item: any) => (
                      <a
                        key={item.blobUrl}
                        href={item.blobUrl}
                        target="_blank"
                        className="download-file"
                        rel="noreferrer"
                      >
                        <img
                          src={AttachedIcon}
                          alt=""
                          className="download-file-icon"
                        />
                        <span className="download-file-content">
                          <span className="download-file-title">
                            {item.fileName}
                          </span>
                          <span className="download-file-size-preview">
                            <span className="download-file-size">
                              {item.fileSize || 'Loading...'}
                            </span>
                            <span className="download-file-preview">
                              Preview
                            </span>
                          </span>
                        </span>
                      </a>
                    ))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <h5 className="unavailability-details-tab-title mt-3">
            Daily breakdown
          </h5>
          <CommonTable<leaveRequestBreakDown>
            columns={leaveBreakdownColumnOptions}
            data={leaveDetails?.leaveRequestBreakDown}
            idKey={'leaveDate' as keyof leaveRequestBreakDown}
            page={1}
            rowsPerPage={50}
            totalRows={100}
            order={order}
            orderBy={orderBy}
            onRequestSort={handleRequestSort}
          />
        </>
      )}
    </div>
  );
};

export default LeaveDetails;
