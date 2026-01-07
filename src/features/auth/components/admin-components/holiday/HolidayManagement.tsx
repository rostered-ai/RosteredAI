import { useEffect, useState } from 'react';
import TableTitle from '@/components/ui/table-title/table-title';
import { toast } from 'react-toastify';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { getData } from '@/services/apiservices';
import { getAdminAI } from '@/lib/auth';
import AddUpdateHolidayTemplate from './AddUpdateHolidayTemplate';
import { holidayTemplateColumns } from './HolidayTemplateColumns';
import { Holidays } from './type';
import {
  addUpdateAdminHoliday,
  getAdminHolidayDetails,
  getAdminHolidayList,
} from './api/holiday_api';
import DeletePanelWithConfirmaion from '@/components/ui/panel/DeletePanelWithConfirmaion';
import { Typography } from '@mui/material';

export const HolidayManagement = () => {
  const admin = getAdminAI();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState<boolean>(false);
  const [showAddUpdateForm, setShowAddUpdateForm] = useState(false);
  const [showDeleteForm, setShowDeleteForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof Holidays>('tblHolidayId');
  const [page, setPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [totalData, setTotalData] = useState<number>(0);
  const [holidayList, setHolidayList] = useState<Holidays[] | null>(null);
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
      const { data, totalRecords } = await getAdminHolidayList({
        search: searchTerm,
        sortBy: orderBy,
        order: order,
        page: page,
        pageSize: rowsPerPage,
        status: null,
      });
      setHolidayList(data);
      setTotalData(totalRecords);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  const handleStatus = async (rowId: string, e: any) => {
    setIsLoading(true);
    const isActive = e?.target?.checked;
    try {
      const statusResponse = await getData(
        'staff',
        `update-holiday-status?holidayId=${rowId}&modifiedBy=${admin?.id}&isActive=${isActive}`,
      );
      if (statusResponse) {
        toast.success('Holiday status updated successfully!');
        loadHolidayList();
        return;
      } else {
        setIsLoading(false);
        toast.error('Something went wrong');
      }
    } catch {
      setIsLoading(false);
      toast.error('something went wrong');
    }
  };

  const handleDelete = async () => {
    setIsDeleteLoading(true);
    try {
      const statusResponse = await getData(
        'staff',
        `delete-admin-holiday?holidayId=${selectedHoliday.tblHolidayId}&modifiedBy=${admin?.id}`,
      );
      if (statusResponse) {
        toast.success('Holiday deleted successfully!');
        loadHolidayList();
        return;
      } else {
        toast.error('Something went wrong');
      }
    } catch {
      toast.error('something went wrong');
    } finally {
      setSelectedHoliday(null);
      setShowDeleteForm(false);
      setIsDeleteLoading(false);
    }
  };

  const handleDuplicate = async (row: Holidays) => {
    try {
      setIsLoading(true);

      const result: any = await getAdminHolidayDetails(row.tblHolidayId);
      const payload = createDuplicatePayload(result, admin?.id || '');
      await addUpdateAdminHoliday(payload);

      toast.success(`Holiday created Successfully`);
      loadHolidayList();
    } catch (error) {
      toast.error('Something went wrong.');
      console.error(error);
      setIsLoading(false);
    }
  };

  const createDuplicatePayload = (response: any, adminId: string) => {
    return {
      templateName: generateCopyName(response.templateName),
      description: response.description,
      countryId: response.countryId,
      stateId: response.stateId,
      year: response.year,
      isActive: response.isActive,
      createdBy: adminId,
      addUpdateAdminPublicHolidayDates: response.holidayDateDetails.map(
        (h: any) => ({
          holidayName: h.holidayName,
          date: h.date,
          createdBy: adminId,
        }),
      ),
    };
  };

  const generateCopyName = (name: string) => {
    const regex = /^(.*?)(?:\s+copy\s+(\d+))?$/i;
    const match = regex.exec(name);

    const baseName = match?.[1]?.trim() || name;
    const currentCopy = match?.[2] ? Number(match[2]) : 0;

    return `${baseName} copy ${currentCopy + 1}`;
  };

  const actions = [
    {
      key: 'edit',
      text: 'Edit Template',
      action: (row: Holidays) => {
        setSelectedHoliday(row);
        setShowAddUpdateForm(true);
      },
      mode: 'edit',
    },
    {
      key: 'duplicate',
      text: 'Duplicate Template',
      action: (row: Holidays) => {
        handleDuplicate(row);
      },
      mode: 'duplicate',
    },
    {
      key: 'delete',
      text: 'Delete Template',
      action: (row: Holidays) => {
        setSelectedHoliday(row);
        setShowDeleteForm(true);
      },
      mode: 'delete',
    },
  ];

  return (
    <>
      <TableTitle
        title={'Holiday Templates'}
        buttonText="Add New Template"
        handleAdd={() => setShowAddUpdateForm(true)}
      />

      <div className="inner-page-container">
        <div className="table-filters">
          <TableFilterSection
            isBulkAction={false}
            isFilter={false}
            onSearchChange={handleSearchChange}
            searchPlaceholderText="Search by template name"
          />
        </div>
        <div className="-mt-4">
          <CommonTable
            isLoader={isLoading}
            columns={holidayTemplateColumns}
            data={holidayList ?? []}
            idKey="tblHolidayId"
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
            toggleSwitch={true}
            handleToggle={handleStatus}
          />
        </div>
      </div>

      {showAddUpdateForm && (
        <AddUpdateHolidayTemplate
          holidayId={selectedHoliday?.tblHolidayId || null}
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
                {selectedHoliday.templateName}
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
