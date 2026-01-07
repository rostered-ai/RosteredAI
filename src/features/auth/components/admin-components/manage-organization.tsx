import { useState } from 'react';
import { useTablePagination } from '@/hooks/useTablePagination';
import { useNavigate } from 'react-router-dom';

import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { Spinner } from '@/components/ui/spinner';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import TableTitle from '@/components/ui/table-title/table-title';
import { getAdminAI } from '@/lib/auth';
import { Tenant, Tenants } from '@/types/admin-components-types';

import { useDeleteMangeOrganisation } from '../api/delete-tenant';
import { useMangeOrganisation } from '../api/manage-organisation';
import { useBusinessAccountDetails } from '../staff-components/reuseablestores';

import { useRefetchData } from './admin-store';
import FilterManageOrganisation from './filter-manage-organisation';
import ManageOrganisationDialog from './manage-organisation-dialog';
import { columnOptions } from './table-column-options';
import { useDataFetch } from '@/hooks/useDataFetch';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

export const ManageOrganisation = () => {
  const navigate = useNavigate();
  const admin = getAdminAI();
  const deleteOrganisation = useDeleteMangeOrganisation({
    mutationConfig: {},
  });
  const { changeBusinessAccountDetails } = useBusinessAccountDetails();

  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [dialogMode, setDialogMode] = useState<string>('');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 400);
  const { refetchData } = useRefetchData();
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({ status: ['Active', 'Inactive'] });

  const {
    page,
    setPage,
    rowsPerPage,
    order,
    orderBy,
    selectedRows,
    handlePageChange,
    handleRowsPerPageChange,
    handleRequestSort,
    handleSelectRow,
    handleSelectAll,
  } = useTablePagination<Tenant>('tenantId', 10);

  const buildStaffPayload = () => {
    const statusMap: Record<string, string> = { Inactive: '0', Active: '1' };
    const statusString =
      selectedFilters?.status?.map((status) => statusMap[status]).join(',') ||
      '';
    return {
      search: debouncedSearch,
      sortBy: orderBy,
      order: order,
      status: statusString && statusString.length === 1 ? statusString : null,
      page: page,
      pageSize: rowsPerPage,
      stateFilter: selectedFilters?.states?.toString(),
      tagAndColorsFilter: selectedFilters?.tags?.toString() || '',
      minLocationCount: selectedFilters?.minValue?.toString() || '0',
      maxLocationCount: selectedFilters?.maxValue?.toString() || '0',
      isDeleted: selectedFilters?.status?.includes('Deleted') ?? false,
    };
  };

  const { data, total, isPending } = useDataFetch<Tenant, any>(
    useMangeOrganisation,
    'tenants',
    'totalRecords',
    buildStaffPayload,
    [
      page,
      debouncedSearch,
      orderBy,
      order,
      refetchData,
      selectedFilters,
      deleteOrganisation.isSuccess,
      rowsPerPage,
    ],
  );

  const handleRestore = (row: Tenant, mode: string) => {
    deleteOrganisation.mutate({
      data: {
        tenantId: row.tenantId.toString(),
        isDeleted: false,
        modifiedBy: admin?.id,
      },
    });
  };
  const handleBulkRestore = (mode: string) => {
    deleteOrganisation.mutate({
      data: {
        tenantId: selectedRows.toString(),
        isDeleted: false,
        modifiedBy: admin?.id,
      },
    });
  };

  const handleEdit = (row: Tenant, mode: string) => {
    changeBusinessAccountDetails(row);
    localStorage.setItem('selectedBusinessId', row.tenantId.toString());
    navigate('/admin/add-business-account');
  };

  const handleDialogOpen = (row: Tenant, mode: string) => {
    setDialogMode(mode);
    setSelectedUser(row);
    setModalOpen(true);
  };
  const handleDialogClose = () => {
    setModalOpen(false);
    setDialogMode('');
  };
  const handleAddAccount = () => {
    changeBusinessAccountDetails(null);
    localStorage.removeItem('selectedBusinessId');
    navigate('/admin/add-business-account');
  };

  const actions = [
    { text: 'Send Email', action: handleDialogOpen, mode: 'sendmail' },
    { text: 'Add/Update Tag', action: handleDialogOpen, mode: 'tag' },
    { text: 'Edit Details', action: handleEdit, mode: 'edit' },
    { text: 'Change Status', action: handleDialogOpen, mode: 'changestatus' },
    { text: 'Delete Organisation', action: handleDialogOpen, mode: 'delete' },
  ];

  const restoreAction = [
    { text: 'Restore Organisation', action: handleRestore, mode: 'restore' },
  ];
  // Wrap handleSelectAll to match CommonTable's expected signature
  const handleSelectAllCheckbox = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    handleSelectAll(data, event.target.checked);
  };
  const handleSearchChange = (value: string) => {
    setPage(1);
    setSearch(value);
  };

  const handleBulkDialogOpen = (mode: string) => {
    setDialogMode(mode);
    setModalOpen(true);
  };

  const selectedEmails = data.filter((user) =>
    selectedRows.includes(user?.tenantId),
  );

  const bulkActions = [
    {
      text: 'Send Email',
      action: handleBulkDialogOpen,
      mode: 'send-mail-bulk',
    },
    {
      text: 'Change Status',
      action: handleBulkDialogOpen,
      mode: 'status-change-bulk',
    },
    {
      text: 'Delete Organisations',
      action: handleBulkDialogOpen,
      mode: 'delete-bulk',
    },
  ];
  const restoreBulkActions = [
    {
      text: 'Restore Organisation',
      action: handleBulkRestore,
      mode: 'restore',
    },
  ];
  return (
    <div>
      <TableTitle
        title={'Manage Organisation'}
        buttonText="Add New Bussiness"
        handleAdd={handleAddAccount}
      />
      <div className="inner-page-container">
        <TableFilterSection
          isFilter={true}
          onSearchChange={handleSearchChange}
          actions={
            selectedFilters?.status?.includes('Deleted')
              ? restoreBulkActions
              : bulkActions
          }
          selectedRowsCount={selectedRows.length}
          filterComponent={
            <FilterManageOrganisation
              selectedFilters={selectedFilters}
              setSelectedFilters={setSelectedFilters}
            />
          }
        />
        {isPending ? (
          <div className="flex h-full items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <>
            <CommonTable<Tenant>
              columns={columnOptions}
              data={data}
              idKey={'tenantId' as keyof Tenant}
              onSelectRow={handleSelectRow}
              selectedRows={selectedRows}
              onSelectAll={handleSelectAllCheckbox}
              page={page}
              rowsPerPage={rowsPerPage}
              totalRows={total}
              buttonText="Add New Business"
              handleAdd={handleAddAccount}
              onPageChange={handlePageChange}
              actions={
                selectedFilters?.status?.includes('Deleted')
                  ? restoreAction
                  : actions
              }
              order={order}
              orderBy={orderBy}
              onRowsPerPageChange={handleRowsPerPageChange}
              onRequestSort={handleRequestSort}
            />
          </>
        )}
      </div>

      <ManageOrganisationDialog
        open={modalOpen}
        onClose={handleDialogClose}
        modes={dialogMode}
        userData={selectedUser}
        bulkIds={selectedRows}
        selectedUser={selectedEmails}
        // selectedNames={selectedNames}
      />
    </div>
  );
};
