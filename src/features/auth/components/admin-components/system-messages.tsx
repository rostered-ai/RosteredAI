import { useEffect, useMemo, useState } from 'react';

import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { Spinner } from '@/components/ui/spinner';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import TableTitle from '@/components/ui/table-title/table-title';
import { SystemMessage } from '@/types/admin-components-types';

import { useGetMessages } from '../api/system-messages';

import AddSystemMessage from './add-system-message-dialog';
import { systemMessagesColumnOptions } from './table-column-options';
import EditSystemMessageDialog from './edit-system-message-dialog';
import { getData } from '@/services/apiservices';
import { useRefetchData } from './admin-store';

export const SystemMessages = () => {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof SystemMessage>('createdDate');

  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<string>('');
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const [selectedRows, setSelectedRows] = useState<any[]>([]);

  const [messagesData, setMessagesData] = useState<SystemMessage[]>([]);
  const [totalData, setTotalData] = useState<number>(0);
  const [search, setSearch] = useState('');
  const [selectedSystemMessage, setSelectedSystemMessage] =
    useState<SystemMessage>({} as SystemMessage);
  const [messageTypeList, setMessageTypeList] = useState([]);

  const { refetchData } = useRefetchData();

  const queryParams = useMemo(
    () => ({
      SortBy: orderBy,
      Order: order,
      Page: page,
      PageSize: rowsPerPage,
      Search: search,
    }),
    [orderBy, order, page, rowsPerPage, search],
  );

  const { data, isLoading, error, refetch } = useGetMessages({
    queryParams,
  });

  useEffect(() => {
    if (data) {
      // const filteredMessages = (data.systemMessages as SystemMessage[]).filter(
      //   (message) => !message?.isDeleted,
      // );

      const filteredMessages = (data.systemMessages as SystemMessage[]).filter(
        (message) => message,
      );

      setMessagesData(filteredMessages || []);
      setTotalData(data.totalRecords || 0);
    }
  }, [data]);

  useEffect(() => {
    if (error) {
      setMessagesData([]);
      setTotalData(0);
    }
  }, [error]);

  useEffect(() => {
    refetch();
  }, [refetchData, refetch]);

  const handlePageChange = (event: any, value: number) => {
    setPage(value);
  };

  const handleSearchChange = (value: string) => {
    setPage(1);
    setSearch(value);
  };

  const handleRequestSort = (property: keyof SystemMessage) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleSelectRow = (id: string) => {
    setSelectedRows((prevSelected) =>
      prevSelected.includes(id)
        ? prevSelected.filter((rowId) => rowId !== id)
        : [...prevSelected, id],
    );
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedRows(messagesData.map((row) => row.id));
    } else {
      setSelectedRows([]);
    }
  };

  const handleBulkDialogOpen = (mode: string) => {
    setDialogMode(mode);
  };

  const handleDialogOpen = (row: SystemMessage, mode: string) => {
    setDialogMode(mode);
    setSelectedSystemMessage(row);
    setModalOpen(true);
  };

  const handleDialogClose = () => {
    setModalOpen(false);
    setDialogMode('');
  };

  const bulkActions = useMemo(
    () => [
      {
        key: 'send-email',
        text: 'Deactivate Messages',
        action: handleBulkDialogOpen,
        mode: 'send-mail-bulk',
      },
      {
        key: 'change-status',
        text: 'Delete Messages',
        action: handleBulkDialogOpen,
        mode: 'status-change-bulk',
      },
    ],
    [],
  );

  const actions = useMemo(
    () => [
      {
        key: 'deactivate',
        text: 'Deactivate Message',
        action: (_row: SystemMessage, _mode: string) => {},
        mode: 'deactive',
      },
      {
        key: 'edit',
        text: 'Edit Message',
        action: handleDialogOpen,
        mode: 'edit',
      },
      {
        key: 'delete',
        text: 'Delete Message',
        action: (_row: SystemMessage, _mode: string) => {},
        mode: 'delete',
      },
    ],
    [],
  );

  const fetchMessageTypes = async () => {
    try {
      const responseLocation: any = await getData(
        'staff',
        '/get-look-up?LookUpTypeId=61381B88-EE32-4839-BF97-357238FD4889', //36
      );
      setMessageTypeList(responseLocation);
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMessageTypes();
  }, []);

  return (
    <div>
      <TableTitle
        title="System Messages"
        buttonText="Add New Message"
        handleAdd={() => setOpenDialog(true)}
      />
      <div className="inner-page-container">
        <TableFilterSection
          isFilter={false}
          onSearchChange={handleSearchChange}
          actions={bulkActions}
          selectedRowsCount={selectedRows.length}
          searchPlaceholderText="Search by message title or content"
        />
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <CommonTable<SystemMessage>
            columns={systemMessagesColumnOptions}
            data={messagesData}
            idKey={'id' as keyof SystemMessage}
            onSelectRow={handleSelectRow}
            selectedRows={selectedRows}
            onSelectAll={handleSelectAll}
            page={page}
            rowsPerPage={rowsPerPage}
            totalRows={totalData}
            onPageChange={handlePageChange}
            actions={actions}
            order={order}
            orderBy={orderBy}
            onRequestSort={handleRequestSort}
          />
        )}
      </div>
      <AddSystemMessage
        open={openDialog}
        onClose={() => setOpenDialog(false)}
      />

      <EditSystemMessageDialog
        open={modalOpen}
        onClose={handleDialogClose}
        modes={dialogMode}
        messageData={messagesData}
        bulkIds={selectedRows}
        selectedMessage={selectedSystemMessage}
      />
    </div>
  );
};
