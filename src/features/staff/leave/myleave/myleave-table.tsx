import React, { useEffect, useState } from 'react';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';

import { LeaveRequest } from '@/types/leave-request-types';
import { useGetEmployeeLeave } from './api/employee-leave-api';
import { toast } from 'react-toastify';
import { getStaffAI } from '@/lib/auth';
import { Spinner } from '@/components/ui/spinner';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import DeleteIcon from '@/assets/staff/delete-iconn.svg';

import { LeaveColumns } from './utils/myleave-columns';

import { AddLeaveRequest } from './off-canvas/add-leave-request';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import FilterLeave from './leave-filter';
import { getDateRange } from '@/utils/dateRange';
import { useCustomDateSelect } from '@/features/auth/components/staff-components/reuseablestores';
import { useDeleteLeave } from './api/delete-leave';
import { usePermissionContext } from '@/context/permission-context';

const MyLeaveTable: React.FC = () => {
  const { hasPermission } = usePermissionContext();

  const leavePermission = {
    isView: hasPermission('Leave.Leave', 'view'),
    isManage: hasPermission('Leave.Leave', 'manage'),
    isDelete: hasPermission('Leave.Leave', 'delete'),
  };
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof LeaveRequest>('leaveEndDate');
  const [page, setPage] = useState<number>(1);
  const [search, setSearch] = useState<string>('');
  const [leaveRequestData, setLeaveRequestData] = useState<LeaveRequest[]>([]);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [isLeaveReqModel, setLeaveReqModelOpen] = useState(false);
  const { customDate } = useCustomDateSelect();
  const employee = getStaffAI();
  const { refetchData, setRefetchData } = useRefetchData();
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({});
  //leave request data store state
  const [totalData, setTotalData] = useState<number>(0);
  const handleSearchChange = (value: string) => {
    setPage(1);
    setSearch(value);
  };
  const getStatus = (): string | null => {
    if (
      !selectedFilters?.status?.length ||
      selectedFilters.status.includes('All')
    ) {
      return '';
    }

    if (selectedFilters.status.length > 1) {
      return selectedFilters.status
        .filter((s) => s.toLowerCase() !== 'all')
        .map((s) => s.toLowerCase())
        .join(',');
    }

    return selectedFilters.status[0]?.toLowerCase() ?? '';
  };
  const queryParams = {
    SortBy: orderBy,
    Order: order,
    Page: page,
    PageSize: rowsPerPage,
    Search: search,
    TblUserId: employee?.id,
    LeaveStatus: getStatus(),
    StartDate:
      selectedFilters?.dateRange?.[0] === 'Custom Date Range'
        ? (customDate?.startDate &&
            new Date(customDate?.startDate).toLocaleDateString('en-CA')) ||
          ''
        : getDateRange(selectedFilters?.dateRange?.[0])?.startDate || '',
    EndDate:
      selectedFilters?.dateRange?.[0] === 'Custom Date Range'
        ? (customDate?.endDate &&
            new Date(customDate?.endDate).toLocaleDateString('en-CA')) ||
          ''
        : getDateRange(selectedFilters?.dateRange?.[0])?.endDate || '',
    LeaveType:
      selectedFilters.leaveType &&
      selectedFilters.leaveType?.[0] === 'All Leave Type'
        ? ''
        : selectedFilters.leaveType?.join(',') || '',
  };

  const { data, isLoading, error, refetch, isError, status } =
    useGetEmployeeLeave({
      queryParams,
      queryConfig: {
        onSuccess: (data: any) => {
          console.log('Leave Request Data:', data);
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
  }, [refetchData, customDate]);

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
  const bulkDeleteRequests = (mode: string) => {
    if (selectedRows.length === 0) return;
    DeleteUnavailibility.mutate({
      data: {
        tblLeaveRequestId: selectedRows.join(','),
        isDeleted: true,
        modifiedBy: employee?.id,
        isBulk: true,
      },
    });
  };
  const bulkActions = [
    {
      text: 'Delete Requests',
      action: bulkDeleteRequests,
      mode: 'approve-leaves-bulk',
    },
  ];
  const handleSelectRow = (id: string) => {
    setSelectedRows((prevSelected: any) =>
      prevSelected.includes(id)
        ? prevSelected.filter((rowId: any) => rowId !== id)
        : [...prevSelected, id],
    );
  };
  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    newPage: number,
  ) => {
    setPage(newPage);
  };

  const DeleteUnavailibility = useDeleteLeave({
    mutationConfig: {
      onSuccess: (_, variables: any) => {
        if (variables?.data?.isBulk) {
          toast.success('Selected leave requests deleted successfully.');
        } else {
          toast.success('Request deleted successfully.');
        }
        setRefetchData();
        setSelectedRows([]);
      },
    },
  });
  const handleDeleteRequest = (row: LeaveRequest) => {
    DeleteUnavailibility.mutate({
      data: {
        tblLeaveRequestId: row.tblLeaveRequestId.toString(),
        isDeleted: true,
        modifiedBy: employee?.id,
        isBulk: false,
      },
    });
  };
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedRows(
        leaveRequestData.map((row: LeaveRequest) => row.tblLeaveRequestId),
      ); // Select all rows
    } else {
      setSelectedRows([]); // Deselect all rows
    }
  };
  const handleRowsPerPageChange = (newRowsPerPage: number) => {
    setRowsPerPage(newRowsPerPage);
    setPage(1); // Reset to first page when changing rows per page
  };
  const handleAdd = () => {
    setLeaveReqModelOpen(true);
  };
  const handleRequestSort = (property: keyof LeaveRequest) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  const actions = [
    {
      text: 'Delete Request',
      icon: DeleteIcon,
      action: handleDeleteRequest,
      mode: 'delete',
    },
  ];
  return (
    <div className="">
      <div className="inner-page-container">
        <div className="pb-2 flex items-center gap-5 ">
          <p className="text-xl font-semibold font-dm">
            Manage your leave requests
          </p>
        </div>
        <div className="time-attendance-request-filters table-filters  pb-1 pt-2">
          <TableFilterSection
            isFilter={true}
            onSearchChange={handleSearchChange}
            actions={bulkActions}
            selectedRowsCount={selectedRows.length}
            filterComponent={
              <FilterLeave
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
              />
            }
            searchPlaceholderText="Search by name and reason"
            addButtonText="New Leave Request"
            addButtonTextOnClick={handleAdd}
          />
        </div>

        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <>
            <CommonTable<LeaveRequest>
              columns={LeaveColumns}
              data={leaveRequestData}
              idKey={'tblLeaveRequestId' as keyof LeaveRequest}
              onSelectRow={handleSelectRow}
              selectedRows={selectedRows}
              onSelectAll={handleSelectAll}
              page={page}
              rowsPerPage={rowsPerPage}
              totalRows={totalData}
              handleAdd={handleAdd}
              onPageChange={handlePageChange}
              actions={actions}
              order={order}
              orderBy={orderBy}
              isBulkAction={true}
              bulkAction={bulkActions}
              buttonText="Add Leave Requests"
              onRowsPerPageChange={handleRowsPerPageChange}
              onRequestSort={handleRequestSort}
              viewHandler={() => console.log('View Request')}
            />
          </>
        )}
        <AddLeaveRequest
          open={isLeaveReqModel}
          onClose={() => setLeaveReqModelOpen(false)}
        />
      </div>
    </div>
  );
};

export default MyLeaveTable;
