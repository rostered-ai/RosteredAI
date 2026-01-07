import React, { useEffect, useMemo, useState } from 'react';
import { useStaff } from '../../reuseablestores';
import { Spinner } from '@/components/ui/spinner';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { LeaveRequest } from '@/types/leave-request-types';
import { toast } from 'react-toastify';

import decline from '@/assets/decline.svg';
import approveActionIcon from '@/assets/approveIcon.svg';

import historyIcon from '@/assets/historyIcon.svg';
import PendingIcon from '@/assets/pending-leave.svg';
import viewRequest from '@/assets/viewRequest.svg';
import viewRoster from '@/assets/viewRoster.svg';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import { useGetEmployeeLeave } from '@/features/staff/leave/myleave/api/employee-leave-api';
import { LeaveColumnsStaff } from './LeaveTableColumns';
import { AddStaffLeaveRequest } from './off-canvas/AddStaffLeave';
import { ViewStaffLeaveRequest } from './off-canvas/ViewStaffLeave';
import LeavesManageDialog from './dailogs/ManageLeavesDialog';

const LeaveTable = () => {
  const { staffDetails } = useStaff();
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof LeaveRequest>('leaveEndDate');
  const [page, setPage] = useState<number>(1);
  const [leaveRequestData, setLeaveRequestData] = useState<LeaveRequest[]>([]);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [isLeaveReqModel, setLeaveReqModelOpen] = useState(false);
  const { refetchData } = useRefetchData();
  const [viewModelOpen, setViewModelOpen] = useState<boolean>(false);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [dialogMode, setDialogMode] = useState<string>('');

  const [SelectedSingleData, setSelectedSingleData] = useState<any>([]);

  const [selectRequest, setSelectRequest] = useState<LeaveRequest | null>(null);
  const handleViewRequest = (row: LeaveRequest) => {
    setSelectRequest(row);
    setViewModelOpen(true);
  };
  //leave request data store state
  const [totalData, setTotalData] = useState<number>(0);
  const handleDialogOpen = (row: any, mode: string) => {
    setDialogMode(mode);
    setSelectedSingleData(row);
    setModalOpen(true);
  };
  const queryParams = {
    SortBy: orderBy,
    Order: order,
    Page: page,
    PageSize: rowsPerPage,
    Search: '',
    TblUserId: staffDetails?.tblUserId,
    LeaveStatus: '',
    StartDate: '',
    EndDate: '',
    LeaveType: '',
  };

  const { data, isLoading, error, refetch } = useGetEmployeeLeave({
    queryParams,
    queryConfig: {
      onSuccess: (data: any) => {
        setLeaveRequestData(data.leaveRequsts || []);
        setTotalData(data.totalRecords || 0);
      },
      onError: () => {
        toast.error('');
        setLeaveRequestData([]);
        setTotalData(0);
      },
    } as any,
  });

  useEffect(() => {
    refetch();
  }, [refetchData,staffDetails]);

  useEffect(() => {
    if (data) {
      setLeaveRequestData(data.leaveRequsts || []);
      setTotalData(data.totalRecords || 0);
    }
    if (error) {
      setLeaveRequestData([]);
      setTotalData(0);
    }
  }, [data, error]);

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    newPage: number,
  ) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (newRowsPerPage: number) => {
    setRowsPerPage(newRowsPerPage);
    setPage(1);
  };
  const handleAdd = () => {
    setLeaveReqModelOpen(true);
  };
  const handleRequestSort = (property: keyof LeaveRequest) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const actions = useMemo(
    () => [
      {
        text: 'View Request',
        icon: viewRequest,
        action: handleViewRequest,
        mode: 'delete',
      },

      {
        text: 'Decline',
        icon: decline,
        action: handleDialogOpen,
        mode: 'decline-single-leave',
        disable: (row: LeaveRequest) => row.leaveStatus === 'declined',
      },
      {
        text: 'Approve',
        icon: approveActionIcon,
        action: handleDialogOpen,
        mode: 'approve-single-leave',
        disable: (row: LeaveRequest) => row.leaveStatus === 'approved',
      },
      {
        text: 'Back to Pending',
        icon: PendingIcon,
        action: handleDialogOpen,
        mode: 'reset-to-pending-single-leave',
        disable: (row: LeaveRequest) => row.leaveStatus === 'pending',
      },
      {
        text: 'View Roster',
        icon: viewRoster,
        action: handleViewRequest,
        mode: 'edit',
      },
      {
        text: 'History',
        icon: historyIcon,
        action: handleViewRequest,
        mode: 'changestatus',
      },
    ],
    [],
  );

  return (
    <div className="mt-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-dark text-base md:text-xl font-semibold">Leave Requests</h3>
          <p className="text-xs hidden md:block -mt-0.5">
            View and manage {staffDetails?.firstName} {staffDetails?.lastName}'s
            leave requests
          </p>
        </div>
        <button
          onClick={() => setLeaveReqModelOpen(true)}
          className="btn btn-primary btn-medium !rounded-lg"
        >
          Create New Request
        </button>
      </div>
      {isLoading ? (
        <div className="flex h-full items-center justify-center">
          <Spinner />
        </div>
      ) : (
        <div className="mt-7">
          <CommonTable<LeaveRequest>
            columns={LeaveColumnsStaff}
            data={leaveRequestData}
            idKey={'tblLeaveRequestId' as keyof LeaveRequest}
            page={page}
            rowsPerPage={rowsPerPage}
            totalRows={totalData}
            handleAdd={handleAdd}
            onPageChange={handlePageChange}
            actions={actions}
            order={order}
            orderBy={orderBy}
            isBulkAction={false}
            buttonText="Create New Request"
            onRowsPerPageChange={handleRowsPerPageChange}
            onRequestSort={handleRequestSort}
            viewHandler={handleViewRequest}
          />
        </div>
      )}
      {viewModelOpen && (
        <ViewStaffLeaveRequest
          open={viewModelOpen}
          data={selectRequest}
          onClose={() => setViewModelOpen(false)}
          openTabIndex={0}
          totalRecords={totalData}
        />
      )}
      <LeavesManageDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        modes={dialogMode}
        singleData={SelectedSingleData}
      />
      {isLeaveReqModel && (
        <AddStaffLeaveRequest
          open={isLeaveReqModel}
          onClose={() => setLeaveReqModelOpen(false)}
        />
      )}
    </div>
  );
};

export default LeaveTable;
