import React, { useEffect, useMemo, useState } from 'react';
import { useStaff } from '../../reuseablestores';
import { Spinner } from '@/components/ui/spinner';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';

import decline from '@/assets/decline.svg';
import approveActionIcon from '@/assets/approveIcon.svg';

import historyIcon from '@/assets/historyIcon.svg';
import PendingIcon from '@/assets/pending-leave.svg';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import { StaffUnavailability } from '@/types/unavailability-request-types';
import { useGetUnavailabilityById } from '@/features/staff/leave/myleave/api/unavailability-api';
import { UnavailabilityColumn } from './UnavailablityColumns';
import { AddStaffUnavailability } from './off-canvas/AddStaffUnavailability';
import { ViewStaffUnavailability } from './off-canvas/ViewStaffUnavailability';
import UnavailabilitiesManageDialog from './ManageUnavailabilitiesDialog';

const UnavailabilityTable = () => {
  const { staffDetails } = useStaff();
  const [page, setPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const { refetchData } = useRefetchData();
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof StaffUnavailability>('endDate');
  const [isLeaveReqModel, setLeaveReqModelOpen] = useState(false);
  const [selectRequest, setSelectRequest] =
    useState<StaffUnavailability | null>(null);
  const [openTabIndex, setOpenTabIndex] = useState(0);
  const [isUnavailabilityReqModel, setIsUnavailabilityReqModel] =
    useState(false);
  const [leaveRequestData, setLeaveRequestData] = useState<
    StaffUnavailability[]
  >([]); //leave request data store state
  const [totalData, setTotalData] = useState<number>(0);
  const [dialogMode, setDialogMode] = useState<string>('');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [SelectedSingleData, setSelectedSingleData] = useState<any>([]);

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

  useEffect(() => {
    const requestData = {
      search: '',
      sortBy: orderBy,
      order,
      page,
      pageSize: rowsPerPage,
      userId: staffDetails?.tblUserId,
      status: '',
      startDate: null,
      endDate: null,

      repeatDays: '',

      isRepeatsWeekly: null,
    };

    listUnavailability.mutate({ data: requestData });
  }, [page, orderBy, order, refetchData, rowsPerPage, staffDetails]);

  const handleAddAccount = () => {
    setIsUnavailabilityReqModel(true);
  };
  const handleDialogOpen = (row: any, mode: string) => {
    setDialogMode(mode);
    setSelectedSingleData(row);
    setModalOpen(true);
  };
  const handleViewRequest = (
    row: StaffUnavailability,
    tabIndex: number = 0,
  ) => {
    setOpenTabIndex(tabIndex);
    setSelectRequest(row);
    setLeaveReqModelOpen(true);
  };
  const actions = useMemo(
    () => [
      {
        text: 'Decline',
        icon: decline,
        action: handleDialogOpen,
        mode: 'decline-single-unavailability',
        disable: (row: StaffUnavailability) => row.status === 'declined',
      },
      {
        text: 'Approve',
        icon: approveActionIcon,
        action: handleDialogOpen,
        mode: 'approve-single-unavailability',
        disable: (row: StaffUnavailability) => row.status === 'approved',
      },
      {
        text: 'Back to Pending',
        icon: PendingIcon,
        action: handleDialogOpen,
        mode: 'reset-to-pending-single-unavailability',
        disable: (row: StaffUnavailability) => row.status === 'pending',
      },

      {
        text: 'History',
        icon: historyIcon,
        action: () => {
          console.log('history');
        },
        mode: 'changestatus',
      },
    ],
    [],
  );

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
    <div className="mt-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-dark text-base md:text-xl font-semibold">
            Unavailability
          </h3>
          <p className="text-xs hidden md:block -mt-0.5">
            View and manage {staffDetails?.firstName} {staffDetails?.lastName}'s
            unavailability requests
          </p>
        </div>
        <button
          onClick={handleAddAccount}
          className="btn btn-primary btn-medium !rounded-lg"
        >
          Create New Request
        </button>
      </div>
      {listUnavailability.isPending ? (
        <div className="flex h-full items-center justify-center">
          <Spinner />
        </div>
      ) : (
        <div className="mt-7">
          <CommonTable<StaffUnavailability>
            columns={UnavailabilityColumn}
            data={leaveRequestData}
            idKey={'staffUnavailabilityId' as keyof StaffUnavailability}
            page={page}
            rowsPerPage={rowsPerPage}
            totalRows={totalData}
            handleAdd={handleAddAccount}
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
      <AddStaffUnavailability
        open={isUnavailabilityReqModel}
        onClose={() => setIsUnavailabilityReqModel(false)}
      />
      {isLeaveReqModel && (
        <ViewStaffUnavailability
          open={isLeaveReqModel}
          data={selectRequest}
          onClose={() => setLeaveReqModelOpen(false)}
          openTabIndex={openTabIndex}
          totalRecords={totalData}
        />
      )}

      <UnavailabilitiesManageDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCloseSubmitted={() => setModalOpen(false)}
        modes={dialogMode}
        singleData={SelectedSingleData}
      />
    </div>
  );
};

export default UnavailabilityTable;
