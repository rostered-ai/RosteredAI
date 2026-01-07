import SystemTableTitle from '@/components/ui/system-setting-table-title/system-setting-table-title';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import { ChevronRight, Sort } from '@mui/icons-material';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { NewQualification } from './components/AddQualificationTenant';
import { useGetQualificationList } from './api/get-qualification-list';
import { toast } from 'react-toastify';
import { getUserAI } from '@/lib/auth';
import { QualificationType } from '@/types/qualification-types';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { Spinner } from '@/components/ui/spinner';
import { QualificationColumns } from './QualificationColums';
import { EditQualification } from './components/EditQualificationTenat';
import { useRefetchData } from '../../admin-components/admin-store';
import DeleteQualificationDialog from './components/DeleteQualificationDialog';

export const QualificationsList = () => {
  const navigate = useNavigate();
  const user = getUserAI();

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] =
    useState<keyof QualificationType>('CreatedDate');
  const [page, setPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [qualificationData, setQualificationData] = useState<
    QualificationType[]
  >([]);
  const [deleteQualification, setDeleteQualification] =
    useState<boolean>(false);
  const [totalData, setTotalData] = useState<number>(0);
  const [editQualification, setEditQualification] = useState<boolean>(false);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [selectedQualification, setSelectedQualification] = useState<any>(null);
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const queryParams = {
    TblTenantId: user?.tenantId,
    Order: order,
    Page: page,
    PageSize: rowsPerPage,
    Search: searchTerm,
    SortBy: orderBy,
    Status: '',
  };
  const { refetchData } = useRefetchData();

  const { data, isLoading, error, refetch } = useGetQualificationList({
    queryParams,
    queryConfig: {
      onSuccess: (data: any) => {},
      onError: () => {
        toast.error('something went wrong');
      },
    } as any,
  });

  useEffect(() => {
    refetch();
  }, [refetchData]);
  useEffect(() => {
    if (data) {
      setQualificationData(data.qualificationlistDetails || []);
      setTotalData(data.totalRecords || 0);
    }
    if (error) {
      setQualificationData([]);
      setTotalData(0);
    }
  }, [data, error]);
  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    newPage: number,
  ) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (newRowsPerPage: number) => {
    setRowsPerPage(newRowsPerPage);
    setPage(1);
  };
  const handleRequestSort = (property: keyof QualificationType) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  const handleEdit = (row: QualificationType, mode: string) => {
    setSelectedQualification(row);
    setEditQualification(true);
  };
  const handleDelete = (row: QualificationType, mode: string) => {
    setSelectedQualification(row);
    setDeleteQualification(true);
  };
  const actions = [
    {
      key: 'edit',
      text: 'Edit',
      action: handleEdit,
      mode: 'edit',
    },
    {
      key: 'delete',
      text: 'Delete',
      action: handleDelete,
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
        qualificationData.map(
          (row: QualificationType) => row.tblQualificationId,
        ),
      );
    } else {
      setSelectedRows([]);
    }
  };
  return (
    <div className="inner-page-container">
      <div className='sticky top-24 bg-white z-10 pb-2 '>
      <div className="comman_header">
        <div className="flex items-center text-xs gap-1 mb-4">
          <button onClick={() => navigate('/app/system-settings')}>
            Settings
          </button>
          <ChevronRight className="w-4 h-4" />
          <button>Qualifications</button>
        </div>
      </div>
      <SystemTableTitle title="Qualifications" />
      </div>
      <div className="time-attendance-request-filters table-filters">
        <TableFilterSection
          isBulkAction={false}
          isFilter={false}
          onSearchChange={handleSearchChange}
          selectedRowsCount={selectedRows.length}
          searchPlaceholderText="Search by qualifications name"
          addButtonText="Create Qualification"
          addButtonTextOnClick={() => setModalOpen(true)}
        />
      </div>
      {isLoading ? (
        <div className="flex h-full items-center justify-center">
          <Spinner />
        </div>
      ) : (
        <div className="mt-7">
          <CommonTable<QualificationType>
            columns={QualificationColumns}
            data={qualificationData}
            idKey={'tblQualificationId' as keyof QualificationType}
            page={page}
            onSelectRow={handleSelectRow}
            selectedRows={selectedRows}
            onSelectAll={handleSelectAll}
            rowsPerPage={rowsPerPage}
            totalRows={totalData}
            handleAdd={() => setModalOpen(true)}
            onPageChange={handlePageChange}
            actions={actions}
            order={order}
            orderBy={orderBy}
            isBulkAction={false}
            buttonText="Create Qualification"
            onRowsPerPageChange={handleRowsPerPageChange}
            onRequestSort={handleRequestSort}
          />
        </div>
      )}
      {modalOpen && (
        <NewQualification
          open={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      )}
      {editQualification && (
        <EditQualification
          open={editQualification}
          onClose={() => setEditQualification(false)}
          qualification={selectedQualification}
        />
      )}
      <DeleteQualificationDialog
        open={deleteQualification}
        onClose={() => setDeleteQualification(false)}
        qualificationId={selectedQualification?.tblQualificationId}
      />
    </div>
  );
};
