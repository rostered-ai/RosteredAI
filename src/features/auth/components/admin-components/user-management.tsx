import { useEffect, useState } from 'react';

import CommonTable, {
  TableAction,
} from '@/components/ui/admin-common-table/admin-common-table';
import { Spinner } from '@/components/ui/spinner';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import TableTitle from '@/components/ui/table-title/table-title';
import { AdminUser, AdminUsers } from '@/types/admin-components-types';

import { useUserManage } from '../api/manage-user';

import AddUserDialog from './add-user-dialog';
import { useRefetchData } from './admin-store';
import { userColumnOptions } from './table-column-options';
import UserManageDialog from './user-manage-dialog';

export const UserManagement = () => {
  const [userData, setUserData] = useState<AdminUsers>([]);

  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<keyof AdminUser>('firstName');
  const [search, setSearch] = useState('');
  const { refetchData } = useRefetchData();

  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<string>('add');
  const [totalData, setTotalData] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const handleOpenDialog = (user: AdminUser, mode: string) => {
    setDialogMode(mode);
    setSelectedUser(user || null);
    setModalOpen(true);
  };

  const [page, setPage] = useState(1);

  const handlePageChange = (event: any, value: any) => {
    setPage(value);
  };
  const handleRowsPerPageChange = (newRowsPerPage: number) => {
    setRowsPerPage(newRowsPerPage);
    setPage(1); 
  };

  const listmanageuser = useUserManage({
    mutationConfig: {
      onSuccess: (data) => {
        setUserData(data?.tenants);
        setTotalData(data?.totalRecords);
      },
      onError: () => {
        setUserData([]);
        setTotalData(0);
      },
    },
  });

  const [selectedRows, setSelectedRows] = useState<any>([]);
  useEffect(() => {
    listmanageuser.mutate({
      data: {
        search: search,
        sortBy: orderBy,
        order: order,
        status: null,
        page: page,
        pageSize: rowsPerPage,
      },
    });
    setSelectedRows([]);
  }, [search, page, orderBy, order, refetchData, rowsPerPage]);

  const handleSelectRow = (id: string) => {
    setSelectedRows((prevSelected: any) =>
      prevSelected.includes(id)
        ? prevSelected.filter((rowId: any) => rowId !== id)
        : [...prevSelected, id],
    );
  };
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedRows(userData.map((row: AdminUser) => row.tblUserId)); 
    } else {
      setSelectedRows([]);
    }
  };
  const handleSearchChange = (value: string) => {
    setPage(1);
    setSearch(value);
  };
  const handleRequestSort = (property: keyof AdminUser) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  const handleBulkDialogOpen = (mode: string) => {
    setDialogMode(mode);
    setModalOpen(true);
  };

  const selectedEmails = userData.filter((user) =>
    selectedRows.includes(user?.tblUserId),
  );

  const actions: TableAction<AdminUser>[] = [
    { text: 'Send Email', action: handleOpenDialog, mode: 'sendmail' },
    {
      text: 'Activate User',
      action: handleOpenDialog,
      mode: 'activate',
      disable: (row: AdminUser) => row.status === 1,
    },
    {
      text: 'Deactivate User',
      action: handleOpenDialog,
      mode: 'deactivate',
      disable: (row: AdminUser) => row.status !== 1,
    },
    { text: 'Edit User', action: handleOpenDialog, mode: 'edit' },
    { text: 'Reset Password', action: handleOpenDialog, mode: 'resetpassword' },
    { text: 'Delete', action: handleOpenDialog, mode: 'delete' },
  ];
  const bulkActions = [
    {
      text: 'Send Email',
      action: handleBulkDialogOpen,
      mode: 'send-mail-bulk',
    },
    {
      text: 'Activate Users',
      action: handleBulkDialogOpen,
      mode: 'activate-bulk',
    },
    {
      text: 'Deactivate Users',
      action: handleBulkDialogOpen,
      mode: 'deactivate-bulk',
    },
    {
      text: 'Reset Password',
      action: handleBulkDialogOpen,
      mode: 'send-resetpassword-bulk',
    },
    {
      text: 'Delete Accounts',
      action: handleBulkDialogOpen,
      mode: 'delete-bulk',
    },
  ];
  return (
    <div>
      <div>
        <TableTitle
          title={'Manage User'}
          buttonText="Add User"
          handleAdd={() => setOpenDialog(true)}
        />
        <div className="inner-page-container">
          <TableFilterSection
            isFilter={false}
            onSearchChange={handleSearchChange}
            actions={bulkActions}
            selectedRowsCount={selectedRows.length}
          />
          {listmanageuser.isPending ? (
            <div className="flex h-full items-center justify-center">
              <Spinner />
            </div>
          ) : (
            <CommonTable<AdminUser>
              columns={userColumnOptions}
              data={userData}
              idKey={'tblUserId' as keyof AdminUser}
              buttonText="Add User"
              handleAdd={() => setOpenDialog(true)}
              onSelectRow={handleSelectRow}
              selectedRows={selectedRows}
              onRowsPerPageChange={handleRowsPerPageChange}
              onSelectAll={handleSelectAll}
              page={page}
              rowsPerPage={rowsPerPage}
              totalRows={totalData}
              onPageChange={handlePageChange}
              actions={actions}
              viewDialog={handleOpenDialog}
              order={order}
              orderBy={orderBy}
              onRequestSort={handleRequestSort}
            />
          )}
        </div>

        <AddUserDialog open={openDialog} onClose={() => setOpenDialog(false)} />
        <UserManageDialog
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          modes={dialogMode}
          userData={selectedUser}
          bulkIds={selectedRows}
          selectedUser={selectedEmails}
        />
      </div>
    </div>
  );
};
