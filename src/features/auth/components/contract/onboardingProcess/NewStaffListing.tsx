import React, { useEffect, useState } from 'react';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { NewStaffListingColumn } from './NewStaffListingColumn';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import { useMenuState } from '../useMenuState';
import FormPanel from '../documentTemplate/FormPanel';
import EyeIcon from '@/assets/contract/eye-icons.svg';
import SendIcon from '@/assets/contract/Send-White-icon.svg';
import { useIsMobile } from '@/lib/mobilescreen';
import { getUserAI } from '@/lib/auth';
import { getNewEmployee } from './api/get-new-employee';
import { EmployeesData } from './api/type';

const NewStaffListing = () => {
  const user = getUserAI();
  const menuState = useMenuState();

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<keyof EmployeesData>('firstName');
  const [selectedRows, setSelectedRows] = useState<EmployeesData | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [totalRecords, setTotalRecords] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [employeesData, setEmployeesData] = useState<EmployeesData[]>([]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm]);

  useEffect(() => {
    console.log('selectedRows', selectedRows);
    fetchData();
  }, [rowsPerPage, order, orderBy, searchTerm]);

  const fetchData = async () => {
    setLoading(true);

    try {
      const payload = {
        search: searchTerm,
        sortBy: orderBy,
        order: order,
        status: null,
        page,
        pageSize: rowsPerPage,
        tenantId: user?.tenantId || '',
      };

      const { data, totalRecords } = await getNewEmployee(payload);
      if (data) {
        let normalizedData: EmployeesData[] = [];

        if (Array.isArray(data)) {
          normalizedData = data;
        } else if (
          typeof data === 'object' &&
          data !== null &&
          'items' in data
        ) {
          normalizedData = (data as any).items || [];
        } else {
          normalizedData = [];
        }
        setEmployeesData(normalizedData);
        setTotalRecords(totalRecords || 0);
      }
    } catch (error) {
      console.error('Error fetching onboarding data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  const handleViewDetails = (row: EmployeesData) => {
    setSelectedRows(row);
    console.log('View Details for:', row);
  };

  const handleSendOnboarding = (row: EmployeesData) => {
    setSelectedRows(row);
    menuState.setDocumentType('formPanel');
  };

  const viewAction = {
    key: 'edit',
    text: '',
    action: (row: EmployeesData) => {
      handleViewDetails(row);
    },
    icon: EyeIcon,
    varient: 'outline-green',
    mode: 'edit',
  };
  const extraActions = [
    viewAction,
    {
      key: 'edit',
      text: 'Send Onboarding Form',
      action: (row: EmployeesData) => {
        handleSendOnboarding(row);
      },
      varient: 'primary',
      mode: 'edit',
    },
  ];
  const mobileExtraActions = [
    viewAction,
    {
      key: 'edit',
      text: '',
      action: (row: EmployeesData) => {
        handleSendOnboarding(row);
      },
      icon: SendIcon,
      varient: 'primary',
      mode: 'edit',
    },
  ];

  return (
    <>
      <TableFilterSection
        isFilter={false}
        onSearchChange={handleSearchChange}
        isBulkAction={false}
        selectedRowsCount={0}
        searchPlaceholderText="Search by staff"
      />

      <CommonTable
        isLoader={loading}
        columns={NewStaffListingColumn}
        data={employeesData}
        idKey="firstName"
        page={page}
        rowsPerPage={rowsPerPage}
        totalRows={totalRecords || 0}
        order={order}
        orderBy={orderBy}
        extraActions={useIsMobile(768) ? mobileExtraActions : extraActions}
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
      />

      {menuState.document.formPanel && <FormPanel menuState={menuState} />}
    </>
  );
};

export default NewStaffListing;
