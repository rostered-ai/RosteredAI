import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import { getUserAI } from '@/lib/auth';
import { Holiday } from './type';
import { deleteHoliday, getHolidayList } from './api/holiday_api';
import { holidayColumnsOption } from './holiday-columns';
import debounce from 'lodash.debounce';
import AddHolidayForm from './AddHolidayForm';
import { Typography } from '@mui/material';
import DeletePanelWithConfirmaion from '@/components/ui/panel/DeletePanelWithConfirmaion';

const HolidayList = ({
  tenantLocationId = '',
}: {
  tenantLocationId: string;
}) => {
  const user = getUserAI();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState<boolean>(false);
  const [showAddUpdateForm, setShowAddUpdateForm] = useState(false);
  const [showDeleteForm, setShowDeleteForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [totalData, setTotalData] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof Holiday>('holidayname');
  const [holidayList, setHolidayList] = useState(null);
  const [selectedHoliday, setSelectedHoliday] = useState<any>(null);

  useEffect(() => {
    setPage(1);
  }, [searchTerm]);

  useEffect(() => {
    loadHolidayList();
  }, [searchTerm, page, rowsPerPage, order]);

  const loadHolidayList = async () => {
    setIsLoading(true);
    try {
      const { data, totalRecords } = await getHolidayList({
        search: searchTerm,
        sortBy: orderBy,
        order: order,
        page: page,
        pageSize: rowsPerPage,
        status: null,
        tenantId: user?.tenantId || '',
        locationId: tenantLocationId,
      });
      setHolidayList(data);
      setTotalData(totalRecords);
    } finally {
      setIsLoading(false);
    }
  };

  const debouncedSearch = debounce((value: string) => {
    setSearchTerm(value);
    setPage(1);
  }, 500);

  const actions = [
    {
      key: 'edit',
      text: 'Edit',
      action: (row: Holiday) => {
        setSelectedHoliday(row);
        setShowAddUpdateForm(true);
      },
      mode: 'edit',
      disable: (row: Holiday) => row.isAdminHoliday,
    },
    {
      key: 'delete',
      text: 'Delete',
      action: (row: Holiday) => {
        setSelectedHoliday(row);
        setShowDeleteForm(true);
      },
      mode: 'delete',
    },
  ];

  const handleDelete = async () => {
    setIsDeleteLoading(true);
    try {
      const response: any = await deleteHoliday(
        selectedHoliday.tenantHolidayId,
        user?.id,
      );
      if (response?.error) {
        throw new Error(response.error);
      }
      toast.success('Holiday deleted successfully');
      loadHolidayList();
    } catch (error) {
      console.error('Error deleting holiday:', error);
      toast.error('Failed to delete holiday. Please try again.');
    } finally {
      setSelectedHoliday(null);
      setShowDeleteForm(false);
      setIsDeleteLoading(false);
    }
  };

  return (
    <>
      <div className="time-attendance-request-filters table-filters">
        <TableFilterSection
          isBulkAction={false}
          isFilter={false}
          onSearchChange={debouncedSearch}
          searchPlaceholderText="Search By Holiday Name"
          addButtonText="Add Holiday"
          addButtonTextOnClick={() => setShowAddUpdateForm(true)}
        />
      </div>
      <CommonTable
        isLoader={isLoading}
        columns={holidayColumnsOption}
        data={holidayList ?? []}
        idKey="tenantHolidayId"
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

      {showAddUpdateForm && (
        <AddHolidayForm
          holidayId={selectedHoliday?.tenantHolidayId || null}
          tenantLocationId={tenantLocationId}
          open={showAddUpdateForm}
          onClose={(isReset) => {
            if (isReset) {
              loadHolidayList();
            }
            setSelectedHoliday(null);
            setShowAddUpdateForm(false);
          }}
        />
      )}

      {showDeleteForm && (
        <DeletePanelWithConfirmaion
          open={showDeleteForm}
          onClose={() => {
            setSelectedHoliday(null);
            setShowDeleteForm(false);
          }}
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
                {selectedHoliday.holidayname}
              </span>{' '}
              holiday?
            </Typography>
          }
          btnLabel="Yes, Delete it"
          title="Delete Holiday"
          handleDelete={handleDelete}
          isDisabled={isDeleteLoading}
        />
      )}
    </>
  );
};

export default HolidayList;
