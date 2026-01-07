import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DeleteIcon from '@/assets/staff/delete-iconn.svg';
import { useGetUnavailabilityById } from './api/unavailability-api';

import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { Spinner } from '@/components/ui/spinner';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';

import { getStaffAI } from '@/lib/auth';
import { StaffUnavailability } from '@/types/unavailability-request-types';

import { unavailabilityColumn } from './utils/unavailability-columns';
import { ViewUnavailability } from './off-canvas/view-unavailability';
import { AddUnavailabilityRequestForm } from './off-canvas/add-unavailability-request';
import FilterUnavailability from './unavailability-filter';
import { getDateRange } from '@/utils/dateRange';
import { getRepeatsWeeklyValue } from '@/features/auth/components/time-attendance/unavailability-request/utils/repeats_filter';
import { useCustomDateSelect } from '@/features/auth/components/staff-components/reuseablestores';
import { useDeleteUnavailibity } from './api/delete-unavailability';

const UnavailabilityTable: React.FC = () => {
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const employee = getStaffAI();
  const [page, setPage] = useState<number>(1);
  const [search, setSearch] = useState<string>('');
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const { refetchData, setRefetchData } = useRefetchData();
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof StaffUnavailability>('endDate');
  const [isLeaveReqModel, setLeaveReqModelOpen] = useState(false);
  const { customDate } = useCustomDateSelect();
  const [selectRequest, setSelectRequest] =
    useState<StaffUnavailability | null>(null);
  const [openTabIndex, setOpenTabIndex] = useState(0);
  const [isUnavailabilityReqModel, setIsUnavailabilityReqModel] =
    useState(false);
  const [leaveRequestData, setLeaveRequestData] = useState<
    StaffUnavailability[]
  >([]); //leave request data store state
  const [totalData, setTotalData] = useState<number>(0);
  const handleSearchChange = (value: string) => {
    setPage(1);
    setSearch(value);
  };
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({});

  const bulkDeleteRequests = (mode: string) => {
    if (selectedRows.length === 0) return;
    DeleteUnavailibility.mutate({
      data: {
        tblStaffUnavailabilityId: selectedRows.join(','),
        isDeleted: true,
        modifiedBy: employee?.id,
        isBulk: true,
      },
    });
  };
  const bulkActions = [
    {
      text: 'Delete Request',
      action: bulkDeleteRequests,
      mode: 'bulkDelete',
    },
  ];

  const DeleteUnavailibility = useDeleteUnavailibity({
    mutationConfig: {
      onSuccess: (_, variables: any) => {
        if (variables?.data?.isBulk) {
          toast.success(
            'Selected unavailability requests deleted successfully.',
          );
        } else {
          toast.success('Request deleted successfully.');
        }
        setRefetchData();
        setSelectedRows([]);
      },
    },
  });
  console.log(selectedRows, 'selected');
  const handleDeleteRequest = (row: StaffUnavailability) => {
    DeleteUnavailibility.mutate({
      data: {
        tblStaffUnavailabilityId: row.staffUnavailabilityId.toString(),
        isDeleted: true,
        modifiedBy: employee?.id,
        isBulk: false,
      },
    });
  };

  const listUnavailability = useGetUnavailabilityById({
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

  const getStatus = (): string | null => {
    if (
      !selectedFilters?.status?.length ||
      selectedFilters.status.includes('All')
    ) {
      return null;
    }

    if (selectedFilters.status.length > 1) {
      return selectedFilters.status
        .filter((s) => s.toLowerCase() !== 'all')
        .map((s) => s.toLowerCase())
        .join(',');
    }

    return selectedFilters.status[0]?.toLowerCase() ?? null;
  };

  useEffect(() => {
    const requestData = {
      search,
      sortBy: orderBy,
      order,
      page,
      pageSize: rowsPerPage,
      userId: employee?.id,
      status: getStatus(),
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
  }, [
    page,
    search,
    orderBy,
    order,
    refetchData,
    rowsPerPage,
    selectedFilters,
    customDate,
  ]);

  const handleAddAccount = () => {
    setIsUnavailabilityReqModel(true);
  };
  const handleViewRequest = (
    row: StaffUnavailability,
    tabIndex: number = 0,
  ) => {
    setOpenTabIndex(tabIndex);
    setSelectRequest(row);
    setLeaveReqModelOpen(true);
  };
  const actions = [
    {
      text: 'Delete Request',
      icon: DeleteIcon,
      action: handleDeleteRequest,
      mode: 'delete',
    },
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
        leaveRequestData.map(
          (row: StaffUnavailability) => row.staffUnavailabilityId,
        ),
      ); // Select all rows
    } else {
      setSelectedRows([]); // Deselect all rows
    }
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
  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    newPage: number,
  ) => {
    setPage(newPage);
  };
  return (
    <div className="">
      <div className="inner-page-container">
        <div className="pb-2 flex items-center gap-5 ">
          <p className="text-xl font-semibold font-dm">
            Manage your unavailability requests
          </p>
        </div>

        {/* {leaveRequestData.length === 0 && !listUnavailability.isPending && (
          <div className="bg-[#FBFBFB] border mt-3 border-[#F3F3F3] items-center flex flex-col gap-2 py-12 justify-center text-center rounded-2xl">
            <img src={UnavailablityBlank} alt="Emergency Icon" className="" />
            <p className="text-base">
              You don't have any unavailability requests
            </p>
            <div>
              <button
                className="btn btn-primary btn-medium"
                // onClick={handleOpenDialog}
              >
                <img src={AddIcon} alt="Add Icon" />
                Add Unavailability Requests
              </button>
            </div>
          </div>
        )} */}

        <div className="time-attendance-request-filters table-filters  pb-1 pt-2">
          <TableFilterSection
            isFilter={true}
            onSearchChange={handleSearchChange}
            actions={bulkActions}
            selectedRowsCount={selectedRows.length}
            filterComponent={
              <FilterUnavailability
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
              />
            }
            searchPlaceholderText="Search by name and reason"
            addButtonText="New Unavailability Request"
            addButtonTextOnClick={handleAddAccount}
          />
        </div>
        {listUnavailability.isPending ? (
          <div className="flex h-full items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <>
            <CommonTable<StaffUnavailability>
              columns={unavailabilityColumn}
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
              isBulkAction={true}
              bulkAction={bulkActions}
              buttonText="Add Unavailability Requests"
              onRowsPerPageChange={handleRowsPerPageChange}
              onRequestSort={handleRequestSort}
              viewHandler={handleViewRequest}
            />
          </>
        )}
      </div>
      <ViewUnavailability
        open={isLeaveReqModel}
        data={selectRequest}
        onClose={() => setLeaveReqModelOpen(false)}
        openTabIndex={openTabIndex}
      />
      <AddUnavailabilityRequestForm
        open={isUnavailabilityReqModel}
        onClose={() => setIsUnavailabilityReqModel(false)}
      />
    </div>
  );
};

export default UnavailabilityTable;
