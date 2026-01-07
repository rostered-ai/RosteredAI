import { useEffect, useMemo, useState } from 'react';

import approveActionIcon from '@/assets/approveIcon.svg';
import decline from '@/assets/decline.svg';
import historyIcon from '@/assets/historyIcon.svg';
import CommonTable, {
  TableAction,
} from '@/components/ui/admin-common-table/admin-common-table';
import { Spinner } from '@/components/ui/spinner';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import { getUserAI } from '@/lib/auth';
import { StaffUnavailability } from '@/types/unavailability-request-types';
import { getDateRange } from '@/utils/dateRange';

import { useRefetchData } from '../../admin-components/admin-store';
import { useCustomDateSelect } from '../../staff-components/reuseablestores';
import { AddLeaveRequestForm } from '../leave-request/off-canvas/add-leave-form';

import { useGetUnavailabilityRequest } from './api/unavailability-request';
import UnavailabilitiesManageDialog from './dailogs/manage-unavailabilities-dialog';
import { AddUnavailabilityRequestForm } from './off-canvas/add-unavailability-form';
import { ViewUnavailabilityRequest } from './off-canvas/view-unavailability-request';
import FilterUnavailabilityRequest from './unavailability-request-filter';
import { getRepeatsWeeklyValue } from './utils/repeats_filter';
import { unavailabilityColumnOptions } from './utils/unavailability-request-columns';
import { usePermission } from '@/hooks/usePermission';
import { usePermissionContext } from '@/context/permission-context';

export const PendingUnavailabilityTable = () => {
  // const unavailabilityPermission = usePermission('Unavailability');
  const { hasPermission, ready } = usePermissionContext();
  const unavailabilityPermission = {
    isView: hasPermission('Unavailability.Unavailability', 'view'),
    isManage: hasPermission('Unavailability.Unavailability', 'manage'),
    isDelete: hasPermission('Unavailability.Unavailability', 'delete'),
  };

  const [selectedRows, setSelectedRows] = useState<any>([]);
  const [isUnavailabilityReqModel, setIsUnavailabilityReqModel] =
    useState<boolean>(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { refetchData } = useRefetchData();
  const user = getUserAI();
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    newPage: number,
  ) => {
    setPage(newPage);
  };
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof StaffUnavailability>('endDate');
  const [isLeaveReqModel, setLeaveReqModelOpen] = useState<boolean>(false);

  const [selectRequest, setSelectRequest] =
    useState<StaffUnavailability | null>(null);
  const [leaveRequestData, setLeaveRequestData] = useState<
    StaffUnavailability[]
  >([]); //leave request data store state
  const [totalData, setTotalData] = useState<number>(0);
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({});

  const [dialogMode, setDialogMode] = useState<string>('');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [SelectedSingleData, setSelectedSingleData] = useState<any>([]);

  const { customDate } = useCustomDateSelect();
  const [openTabIndex, setOpenTabIndex] = useState<number>(0);

  const handleHistoryOpen = (row: any, mode: string) => {
    handleViewRequest(row, 2);
  };

  const handleViewRequest = (
    row: StaffUnavailability,
    tabIndex: number = 0,
  ) => {
    setOpenTabIndex(tabIndex);
    setSelectRequest(row);
    setLeaveReqModelOpen(true);
  };

  const listUnavailability = useGetUnavailabilityRequest({
    mutationConfig: {
      onSuccess: (data) => {
        setLeaveRequestData(data.staffUnavailabilities);
        setTotalData(data.totalRecords);
      },
      onError: () => {
        setLeaveRequestData([]);

        setTotalData(0);
      },
    },
  });
  useEffect(() => {
    const isCustomDateRangeValid =
      Array.isArray(selectedFilters.dateRange) &&
      selectedFilters.dateRange[0] === 'Custom Date Range' &&
      customDate?.startDate instanceof Date &&
      customDate?.endDate instanceof Date;

    const isNonCustomDateRange =
      selectedFilters.dateRange?.[0] !== 'Custom Date Range';

    if (isCustomDateRangeValid || isNonCustomDateRange) {
      const requestData = {
        search,
        sortBy: orderBy,
        order,
        page,
        pageSize: rowsPerPage,
        tenantId: user?.tenantId,
        status: 'pending',
        startDate:
          selectedFilters?.dateRange?.[0] === 'Custom Date Range'
            ? (customDate?.startDate &&
                new Date(customDate.startDate).toLocaleDateString('en-CA')) ||
              null
            : getDateRange(selectedFilters?.dateRange?.[0])?.startDate || null,
        endDate:
          selectedFilters?.dateRange?.[0] === 'Custom Date Range'
            ? (customDate?.endDate &&
                new Date(customDate.endDate).toLocaleDateString('en-CA')) ||
              null
            : getDateRange(selectedFilters?.dateRange?.[0])?.endDate || null,
        repeatDays:
          selectedFilters?.repeats?.includes('All') ||
          selectedFilters?.repeats === undefined
            ? null
            : selectedFilters.repeats
                .filter((i) => i !== 'Once Off' && i !== 'Weekly')
                ?.map((type) => {
                  const typeMap: { [key: string]: string } = {
                    'Repeat on Monday': 'Mon',
                    'Repeat on Tuesday': 'Tue',
                    'Repeat on Wednesday': 'Wed',
                    'Repeat on Thursday': 'Thu',
                    'Repeat on Friday': 'Fri',
                    'Repeat on Saturday': 'Sat',
                    'Repeat on Sunday': 'Sun',
                  };
                  return typeMap[type] || type.toLowerCase();
                })
                .join(',') || '',
        isRepeatsWeekly: getRepeatsWeeklyValue(selectedFilters),
      };

      listUnavailability.mutate({ data: requestData });
    }

    setSelectedRows([]);
  }, [
    page,
    search,
    orderBy,
    order,
    refetchData,
    selectedFilters,
    rowsPerPage,
    customDate,
  ]);

  const handleDialogOpen = (row: any, mode: string) => {
    setDialogMode(mode);
    setSelectedSingleData(row);
    setModalOpen(true);
  };
  const handleAddAccount = () => {};

  const actions = [
    unavailabilityPermission.isManage
      ? {
          text: 'Approve',
          icon: approveActionIcon,
          action: handleDialogOpen,
          mode: 'approve-single-unavailability',
        }
      : null,
    unavailabilityPermission.isManage
      ? {
          text: 'Decline',
          icon: decline,
          action: handleDialogOpen,
          mode: 'decline-single-unavailability',
        }
      : null,

    unavailabilityPermission.isView
      ? {
          text: 'History',
          icon: historyIcon,
          action: handleHistoryOpen,
          mode: 'changestatus',
        }
      : null,
  ].filter((action) => action !== null) as TableAction<StaffUnavailability>[];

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
        leaveRequestData.map(
          (row: StaffUnavailability) => row.staffUnavailabilityId,
        ),
      );
    } else {
      setSelectedRows([]);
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

  const handleRequestSort = (property: keyof StaffUnavailability) => {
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
      text: 'Approve Requests',
      action: handleBulkDialogOpen,
      mode: 'approve-unavailabilities-bulk',
    },
    {
      text: 'Decline Requests',
      action: handleBulkDialogOpen,
      mode: 'decline-unavailabilities-bulk',
    },
  ];

  const selectedLeaveData = useMemo(
    () =>
      leaveRequestData.filter((item) =>
        selectedRows.includes(item.staffUnavailabilityId),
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
              <FilterUnavailabilityRequest
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
              />
            }
            searchPlaceholderText="Search by name and reason"
            addButtonText={
              unavailabilityPermission.isManage
                ? 'New Unavailability Request'
                : ''
            }
            addButtonTextOnClick={() => setIsUnavailabilityReqModel(true)}
          />
        </div>
        {listUnavailability.isPending ? (
          <div className="flex h-full items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <>
            <CommonTable<StaffUnavailability>
              columns={unavailabilityColumnOptions}
              data={leaveRequestData}
              idKey={'staffUnavailabilityId' as keyof StaffUnavailability}
              onSelectRow={handleSelectRow}
              selectedRows={selectedRows}
              onSelectAll={handleSelectAll}
              page={page}
              rowsPerPage={rowsPerPage}
              totalRows={totalData}
              handleAdd={handleAddAccount}
              onPageChange={handlePageChange}
              actions={actions}
              order={order}
              orderBy={orderBy}
              onRowsPerPageChange={handleRowsPerPageChange}
              onRequestSort={handleRequestSort}
              viewRequestButton={true}
              viewHandler={handleViewRequest}
            />
          </>
        )}
        {isLeaveReqModel && (
          <ViewUnavailabilityRequest
            open={isLeaveReqModel}
            data={selectRequest}
            onClose={() => setLeaveReqModelOpen(false)}
            openTabIndex={openTabIndex}
            totalRecords={totalData}
          />
        )}
      </>

      <UnavailabilitiesManageDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCloseSubmitted={() => setModalOpen(false)}
        modes={dialogMode}
        unAvailabilitiesData={selectedLeaveData}
        singleData={SelectedSingleData}
        bulkIds={selectedRows}
      />

      {isUnavailabilityReqModel && (
        <AddUnavailabilityRequestForm
          open={isUnavailabilityReqModel}
          onClose={() => setIsUnavailabilityReqModel(false)}
        />
      )}
    </>
  );
};
