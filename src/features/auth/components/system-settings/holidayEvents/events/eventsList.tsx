import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import ContractArchiveImage from '@/assets/contract/Archive-contract.svg';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import { getUserAI } from '@/lib/auth';
import WithdrawDialog from '../../../contract/onboardingProcess/dialogs/withdraw-dialog';
import { DrawerState, EventList } from '../type';
import AddEventForm from './addEventForm';
import { deleteEvent, getEventList } from './api/eventList_api';
import { eventsColumnsOption } from './events-columns';
import debounce from 'lodash.debounce';
import DeletePanelWithConfirmaion from '@/components/ui/panel/DeletePanelWithConfirmaion';
import { Typography } from '@mui/material';

const EventsList = ({
  tenantLocationId = '',
}: {
  tenantLocationId: string;
}) => {
  const user = getUserAI();

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [totalData, setTotalData] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof EventList>('eventName');
  const [eventData, setEventData] = useState(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [deleteOpen, setDeleteOpen] = useState<boolean>(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [openDrawer, setOpenDrawer] = useState<DrawerState>({
    addDrawer: false,
    editDrawer: false,
    deleteDrawer: false,
    eventId: null,
  });

  useEffect(() => {
    loadEventList(searchTerm);
  }, [page, rowsPerPage, order, searchTerm]);

  const loadEventList = async (searchTerm: string) => {
    setIsLoading(true);
    try {
      const { eventListResponses = [], totalRecords = 0 } = await getEventList({
        tenantId: user?.tenantId || '',
        searchTerm,
        tenantLocationId,
        sortBy: orderBy,
        order,
        page,
        pageSize: rowsPerPage,
      });
      setEventData(eventListResponses);
      setTotalData(totalRecords);
    } finally {
      setIsLoading(false);
    }
  };

  const debouncedSearch = debounce((value: string) => {
    setSearchTerm(value);
    setPage(1);
  }, 500);

  const handleOpen = (eventId: string) => {
    setOpenDrawer((prev: DrawerState) => ({
      ...prev,
      addDrawer: true,
      eventId: eventId === 'ADD_EVENT' ? null : eventId,
    }));
  };

  const actions = [
    {
      key: 'edit',
      text: 'View & Edit',
      action: (row: any) => {
        handleOpen(row?.tblEventId);
      },
      mode: 'edit',
    },
    {
      key: 'delete',
      text: 'Delete',
      action: (row: any) => {
        setDeleteOpen(true);
        setSelectedEvent(row);
      },
      mode: 'delete',
    },
  ];

  const deleteAction = [
    {
      label: 'Cancel',
      onClick: () => setDeleteOpen(false),
      variant: 'none',
      disabled: false,
    },
    {
      label: 'Delete',
      onClick: () => {
        handleDelete();
      },
      variant: 'danger',
      disabled: false,
    },
  ];

  const handleDelete = async () => {
    try {
      setIsLoading(true);
      const response: any = await deleteEvent(
        selectedEvent?.tblEventId,
        user?.id,
      );
      setDeleteOpen(false);
      if (response?.error) {
        throw new Error(response.error);
      }
      toast.success('Event deleted successfully');
      loadEventList(searchTerm);
    } catch (error) {
      console.error('Error deleting Event:', error);
      toast.error('Failed to delete event. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="time-attendance-request-filters table-filters">
        <TableFilterSection
          isBulkAction={false}
          isFilter={false}
          onSearchChange={debouncedSearch}
          searchPlaceholderText="Search By Event Name"
          addButtonText="Add Event"
          addButtonTextOnClick={() => handleOpen('ADD_EVENT')}
        />
      </div>
      <CommonTable
        isLoader={isLoading}
        columns={eventsColumnsOption}
        data={eventData ?? []}
        idKey="tblEventId"
        page={page}
        rowsPerPage={rowsPerPage}
        totalRows={totalData}
        order={order}
        orderBy={orderBy}
        onPageChange={(event, newPage) => setPage(newPage)}
        onRowsPerPageChange={(newRowsPerPage) => {
          setPage(1);
          setRowsPerPage(newRowsPerPage);
        }}
        onRequestSort={(property) => {
          const isAsc = orderBy === property && order === 'asc';
          setOrder(isAsc ? 'desc' : 'asc');
          setOrderBy(property);
        }}
        actions={actions}
      />

      {openDrawer.addDrawer && (
        <AddEventForm
          openDrawer={openDrawer.addDrawer}
          setOpenDrawer={setOpenDrawer}
          eventId={openDrawer.eventId}
          loadEventList={() => loadEventList(searchTerm)}
          tenantLocationId={tenantLocationId}
        />
      )}

      {deleteOpen && (
        <>
          <WithdrawDialog
            onClose={() => setDeleteOpen(false)}
            open={deleteOpen}
            image={ContractArchiveImage}
            title="Are you sure you want to delete?"
            actions={deleteAction}
          />
          <DeletePanelWithConfirmaion
            open={deleteOpen}
            onClose={() => setDeleteOpen(false)}
            content={
              <Typography
                sx={{
                  fontFamily: 'DM Sans',
                  fontSize: '1.875rem',
                  fontWeight: 600,
                  color: '#111827',
                }}
              >
                Are you sure you want to delete <br />
                <span style={{ fontWeight: 700 }}>
                  {selectedEvent?.eventName}
                </span>{' '}
                holiday?
              </Typography>
            }
            btnLabel="Yes, Delete it"
            title="Delete Holiday"
            handleDelete={handleDelete}
            isDisabled={isLoading}
          />
        </>
      )}
    </>
  );
};

export default EventsList;
