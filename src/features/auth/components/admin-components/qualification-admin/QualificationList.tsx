import { ChangeEvent, useEffect, useState } from 'react';
import { useRefetchData } from '../admin-store';
import TableTitle from '@/components/ui/table-title/table-title';
import { AddAdminQualification } from './AddAdminQualification';
import { useGetQualificationList } from '../../system-settings/qualifications/api/get-qualification-list';
import { QualificationType } from '@/types/qualification-types';
import { toast } from 'react-toastify';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { QualificationColumns } from './QualificationColumns';
import DeleteAdminQualificationDialog from './DeleteQualification';
import { getData } from '@/services/apiservices';
import { getAdminAI } from '@/lib/auth';
import { EditAdminQualification } from './EditAdminQualification';

export const QualificationManagement = () => {
  const { refetchData } = useRefetchData();
  const admin = getAdminAI();
  const [addModal, setAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] =
    useState<keyof QualificationType>('CreatedDate');
  const [page, setPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [totalData, setTotalData] = useState<number>(0);
  const [qualificationData, setQualificationData] = useState<
    QualificationType[]
  >([]);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [editQualification, setEditQualification] = useState<boolean>(false);
  const [selectedQualification, setSelectedQualification] = useState<any>(null);
  const [deleteQualification, setDeleteQualification] =
    useState<boolean>(false);
  const queryParams = {
    TblTenantId: '00000000-0000-0000-0000-000000000000',
    Order: order,
    Page: page,
    PageSize: rowsPerPage,
    Search: searchTerm,
    SortBy: orderBy,
    Status: '',
  };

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
  const handleRowsPerPageChange = (newRowsPerPage: number) => {
    setRowsPerPage(newRowsPerPage);
    setPage(1);
  };
  const handleRequestSort = (property: keyof QualificationType) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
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
  const handleStatus = async (rowId: string, e: any) => {
    const isActive = e?.target?.checked;
    console.log(isActive, 'isActive');
    try {
      const statusResponse = await getData(
        'staff',
        `update-qualification-status-flag?qualificationId=${rowId}&modifiedBy=${admin?.id}&status=${isActive}`,
      );
      if (statusResponse) {
        toast.success('Qualification status updated successfully!');
        refetch();
        return;
      } else {
        toast.error('Something went wrong');
      }
    } catch {
      toast.error('something went wrong');
    }
  };
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };
  const handleDelete = (qualification: QualificationType) => {
    setSelectedQualification(qualification);
    setDeleteQualification(true);
  };
  const handleEdit = (row: QualificationType) => {
    setSelectedQualification(row);
    setEditQualification(true);
  };
  const actions = [
    {
      key: 'edit',
      text: 'Edit Template',
      action: handleEdit,
      mode: 'edit',
    },
    {
      key: 'delete',
      text: 'Delete Template',
      action: handleDelete,
      mode: 'delete',
    },
  ];
  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    newPage: number,
  ) => {
    setPage(newPage);
  };

  return (
    <>
      <TableTitle
        title={'Qualifications Templates'}
        buttonText="Add New Template"
        handleAdd={() => setAddModal(true)}
      />
      <div className="inner-page-container">
        <div className="table-filters">
          <TableFilterSection
            isBulkAction={false}
            isFilter={false}
            onSearchChange={handleSearchChange}
            selectedRowsCount={selectedRows.length}
            searchPlaceholderText="Search by template name"
          />
        </div>

        <div className="-mt-4">
          <CommonTable<QualificationType>
            isLoader={isLoading}
            columns={QualificationColumns}
            data={qualificationData}
            idKey={'tblQualificationId' as keyof QualificationType}
            page={page}
            onSelectRow={handleSelectRow}
            selectedRows={selectedRows}
            onSelectAll={handleSelectAll}
            rowsPerPage={rowsPerPage}
            totalRows={totalData}
            handleAdd={() => setAddModal(true)}
            onPageChange={handlePageChange}
            actions={actions}
            order={order}
            orderBy={orderBy}
            isBulkAction={false}
            toggleSwitch={true}
            handleToggle={handleStatus}
            buttonText="Create Qualification"
            onRowsPerPageChange={handleRowsPerPageChange}
            onRequestSort={handleRequestSort}
          />
        </div>
      </div>
      {addModal && (
        <AddAdminQualification
          open={addModal}
          onClose={() => setAddModal(false)}
        />
      )}
      {editQualification && (
        <EditAdminQualification
          open={editQualification}
          onClose={() => setEditQualification(false)}
          qualification={selectedQualification}
        />
      )}
      <DeleteAdminQualificationDialog
        open={deleteQualification}
        onClose={() => setDeleteQualification(false)}
        qualificationId={selectedQualification?.tblQualificationId}
      />
    </>
  );
};
