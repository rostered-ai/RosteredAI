import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import allLeaveIcon from '@/assets/allLeave.svg';
import decline from '@/assets/decline.svg';
import historyIcon from '@/assets/historyIcon.svg';
import PendingIcon from '@/assets/pending-leave.svg';
import viewRequest from '@/assets/viewRequest.svg';
import viewRoster from '@/assets/viewRoster.svg';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { Spinner } from '@/components/ui/spinner';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import { getUserAI } from '@/lib/auth';
import { LeaveRequest } from '@/types/leave-request-types';
import { getDateRange } from '@/utils/dateRange';

import { useRefetchData } from '../../admin-components/admin-store';
import { useGetLeaveRequest } from '../../api/leave-request';
import {
  useBusinessAccountDetails,
  useCustomDateSelect,
} from '../../staff-components/reuseablestores';

import LeavesManageDialog from './dailogs/manage-leaves-dialog';
import FilterLeaveRequest from './leave-request-filter';
import { AddLeaveRequestForm } from './off-canvas/add-leave-form';
import { ViewLeaveRequest } from './off-canvas/view-leave';
import { pendingLeaveColumnOptions } from './utils/leave-table-column';
import { usePermission } from '@/hooks/usePermission';
import { usePermissionContext } from '@/context/permission-context';

interface FilterMenuProps {
  selectedFilters: Record<string, string[]>;
  setSelectedFilters: React.Dispatch<
    React.SetStateAction<Record<string, string[]>>
  >;
}
export const ApproveLeaveTable: React.FC<FilterMenuProps> = ({
  selectedFilters,
  setSelectedFilters,
}) => {
  // const leavePermission = usePermission('Leave');

  const { hasPermission } = usePermissionContext();
  const leavePermission = {
    isView: hasPermission('Leave.Leave', 'view'),
    isManage: hasPermission('Leave.Leave', 'manage'),
    isDelete: hasPermission('Leave.Leave', 'delete'),
  };

  const [selectedRows, setSelectedRows] = useState<any>([]);
  const [dialogMode, setDialogMode] = useState<string>('');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { changeBusinessAccountDetails } = useBusinessAccountDetails();
  const { refetchData } = useRefetchData();
  const user = getUserAI();
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [viewModelOpen, setViewModelOpen] = useState<boolean>(false);
  const [selectRequest, setSelectRequest] = useState<LeaveRequest | null>(null);
  const handleViewRequest = (row: LeaveRequest) => {
    setSelectRequest(row);
    setViewModelOpen(true);
  };
  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    newPage: number,
  ) => {
    setPage(newPage);
  };
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof LeaveRequest>('leaveEndDate');
  const [isLeaveReqModel, setLeaveReqModelOpen] = useState<boolean>(false);
  const { customDate } = useCustomDateSelect();

  const [leaveRequestData, setLeaveRequestData] = useState<LeaveRequest[]>([]);
  const [totalData, setTotalData] = useState<number>(0);
  const [SelectedSingleData, setSelectedSingleData] = useState<any>([]);

  const queryParams = {
    SortBy: orderBy,
    Order: order,
    Page: page,
    PageSize: rowsPerPage,
    Search: search,
    TenantId: user?.tenantId,
    LeaveStatus: 'approved',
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
    AreaLocation:
      selectedFilters.area && selectedFilters.area?.[0] === 'All Area'
        ? ''
        : selectedFilters?.area?.join(',') || '',

    LeaveType:
      selectedFilters.leaveType &&
      selectedFilters.leaveType?.[0] === 'All Leave Type'
        ? ''
        : selectedFilters.leaveType?.join(',') || '',
  };

  const { data, isLoading, error, refetch } = useGetLeaveRequest({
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
    if (
      Array.isArray(selectedFilters.dateRange) &&
      selectedFilters.dateRange[0] === 'Custom Date Range' &&
      customDate?.startDate instanceof Date &&
      customDate?.endDate instanceof Date
    ) {
      refetch();
      setSelectedRows([]);
    } else if (selectedFilters.dateRange?.[0] !== 'Custom Date Range') {
      refetch();
      setSelectedRows([]);
    }
  }, [
    orderBy,
    order,
    page,
    rowsPerPage,
    search,
    selectedFilters,
    customDate,
    refetchData,
  ]);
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

  const handleDialogOpen = (row: any, mode: string) => {
    setDialogMode(mode);
    setSelectedSingleData(row);
    setModalOpen(true);
  };

  const handleAddAccount = () => {
    changeBusinessAccountDetails(null);
  };

  const actions = [
    leavePermission.isView
      ? {
          text: 'View Request',
          icon: viewRequest,
          action: handleViewRequest,
          mode: 'delete',
        }
      : null,

    leavePermission.isManage
      ? {
          text: 'Decline',
          icon: decline,
          action: handleDialogOpen,
          mode: 'decline-single-leave',
        }
      : null,
    leavePermission.isManage
      ? {
          text: 'Back to Pending',
          icon: PendingIcon,
          action: handleDialogOpen,
          mode: 'reset-to-pending-single-leave',
        }
      : null,
    leavePermission.isView
      ? {
          text: 'View Roster',
          icon: viewRoster,
          action: handleDialogOpen,
          mode: 'edit',
        }
      : null,
    leavePermission.isView
      ? {
          text: 'History',
          icon: historyIcon,
          action: handleDialogOpen,
          mode: 'changestatus',
        }
      : null,
    leavePermission.isManage
      ? {
          text: 'All Leave for "Users"',
          icon: allLeaveIcon,
          action: handleDialogOpen,
          mode: 'delete',
        }
      : null,
  ];

  const handleSelectRow = (id: string) => {
    setSelectedRows((prevSelected: any) =>
      prevSelected.includes(id)
        ? prevSelected.filter((rowId: any) => rowId !== id)
        : [...prevSelected, id],
    );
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
  const handleSearchChange = (value: string) => {
    setPage(1);
    setSearch(value);
  };
  const handleRowsPerPageChange = (newRowsPerPage: number) => {
    setRowsPerPage(newRowsPerPage);
    setPage(1); // Reset to first page when changing rows per page
  };

  const handleRequestSort = (property: keyof LeaveRequest) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleBulkDialogOpen = (mode: string) => {
    setDialogMode(mode);
    setModalOpen(true);
  };

  const bulkActions = [
    {
      text: 'Decline Requests',
      action: handleBulkDialogOpen,
      mode: 'decline-leaves-bulk',
    },
    {
      text: 'Back to Pending',
      action: handleBulkDialogOpen,
      mode: 'reset-to-pending-leaves-bulk',
    },
    {
      text: 'Send Message',
      action: handleBulkDialogOpen,
      mode: 'send-message-leaves-bulk',
    },
  ];

  const selectedLeaveData = useMemo(
    () =>
      leaveRequestData.filter((item) =>
        selectedRows.includes(item.tblLeaveRequestId),
      ),
    [selectedRows, leaveRequestData],
  );

  return (
    <>
      <>
        <div className="time-attendance-request-filters table-filters">
          <TableFilterSection
            isFilter={true}
            onSearchChange={handleSearchChange}
            actions={bulkActions}
            selectedRowsCount={selectedRows.length}
            filterComponent={
              <FilterLeaveRequest
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
              />
            }
            searchPlaceholderText="Search by name and reason"
            addButtonText={leavePermission.isManage ? 'New Leave Request' : ''}
            addButtonTextOnClick={() => setLeaveReqModelOpen(true)}
          />
        </div>
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <>
            <CommonTable<LeaveRequest>
              columns={pendingLeaveColumnOptions}
              data={leaveRequestData}
              idKey={'tblLeaveRequestId' as keyof LeaveRequest}
              onSelectRow={handleSelectRow}
              selectedRows={selectedRows}
              onSelectAll={handleSelectAll}
              page={page}
              rowsPerPage={rowsPerPage}
              totalRows={totalData}
              handleAdd={handleAddAccount}
              onPageChange={handlePageChange}
              actions={actions.filter((action) => action !== null)}
              order={order}
              orderBy={orderBy}
              onRowsPerPageChange={handleRowsPerPageChange}
              onRequestSort={handleRequestSort}
              viewHandler={handleViewRequest}
            />
          </>
        )}
      </>

      <LeavesManageDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        modes={dialogMode}
        LeavesData={selectedLeaveData}
        singleData={SelectedSingleData}
        bulkIds={selectedRows}
      />
      {viewModelOpen && (
        <ViewLeaveRequest
          open={viewModelOpen}
          data={selectRequest}
          onClose={() => setViewModelOpen(false)}
          openTabIndex={0}
          totalRecords={totalData}
        />
      )}
      {isLeaveReqModel && (
        <AddLeaveRequestForm
          open={isLeaveReqModel}
          onClose={() => setLeaveReqModelOpen(false)}
        />
      )}
    </>
  );
};
