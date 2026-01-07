import React, { useEffect, useState } from 'react';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { Spinner } from '@/components/ui/spinner';
import { LeaveRequest } from '@/types/leave-request-types';
import { getData } from '@/services/apiservices';
import { toast } from 'react-toastify';
import { useGetLeaveHistory } from '@/features/auth/components/time-attendance/leave-request/api/leave-history';
import { leaveHistoryColumnOptions } from '@/features/auth/components/time-attendance/leave-request/utils/leave-table-column';

const LeaveHistory: React.FC<{
  leaveData: LeaveRequest;
}> = ({ leaveData }) => {
  const [historyData, setHistoryData] = useState<LeaveRequest[]>([]);
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof LeaveRequest>('createdDate');
  const [loading, setLoading] = useState(false);
  const [leaveBalance, setLeaveBalance] = useState<any>(null);
  // const user = getUserAI();

  const listHistory = useGetLeaveHistory({
    mutationConfig: {
      onSuccess: (data) => {
        console.log(data, 'asdas');
        setHistoryData(data);
      },
      onError: () => {
        setHistoryData([]);
        toast.error('Error fetching leave history');
      },
    },
  });
  useEffect(() => {
    const requestData = {
      search: '',
      sortBy: orderBy,
      order: order,
      status: null,
      page: 1,
      pageSize: 100,
      staffId: leaveData?.tblStaffId,
    };

    listHistory.mutate({ data: requestData });
  }, [leaveData, order, orderBy]);
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const responseBalance: any = await getData(
          'staff',
          `/api/LeaveRequest/get-leave-balance?staffId=${leaveData.tblStaffId}`,
        );
        setLeaveBalance(responseBalance);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching areas:', error);
      }
    };
    fetchData();
  }, [leaveData]);

  const handleRequestSort = (property: keyof LeaveRequest) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  return (
    <div className="unavailability-details-tab">
      <h5 className="unavailability-details-tab-title">
        Balances for this request
      </h5>
      {loading ? (
        <Spinner />
      ) : (
        <div className="flex gap-4 flex-wrap my-3">
          {/* Current Balance Card */}
          <div className="bg-[#ecfff7] border-2 border-green rounded-xl p-4 flex-1 min-w-48">
            <div className="text-sm font-bold  mb-1">Current Balance</div>
            <div className="text-sm ">
              {leaveBalance?.currentBalance?.leaveType}
            </div>
            <div className="text-[40px] font-bold ">
              {leaveBalance?.currentBalance?.balance}
            </div>
            <div className="text-sm">{leaveBalance?.currentBalance?.unit}</div>
          </div>

          {/* Future Balance Card */}
          <div className="bg-[#ecfff7] border-2 border-green rounded-xl p-4 flex-1 min-w-48">
            <div className="text-sm font-bold mb-1">
              Balance At {leaveBalance?.balanceAtDate?.date?.replace(/-/g, '/')}
            </div>
            <div className="text-sm ">
              {' '}
              {leaveBalance?.balanceAtDate?.leaveType}
            </div>
            <div className="text-[40px] font-bold ">
              {' '}
              {leaveBalance?.balanceAtDate?.balance}
            </div>
            <div className="text-sm">{leaveBalance?.balanceAtDate?.unit}</div>
          </div>
        </div>
      )}
      <h5 className="unavailability-details-tab-title">Leave History</h5>
      {listHistory.isPending ? (
        <Spinner />
      ) : (
        // <div className="bg-white">
          <CommonTable<LeaveRequest>
            columns={leaveHistoryColumnOptions}
            data={historyData}
            idKey={'createdDate' as keyof LeaveRequest}
            page={1}
            rowsPerPage={50}
            totalRows={100}
            order={order}
            orderBy={orderBy}
            onRequestSort={handleRequestSort}
          />
        // </div>
      )}{' '}
    </div>
  );
};

export default LeaveHistory;
