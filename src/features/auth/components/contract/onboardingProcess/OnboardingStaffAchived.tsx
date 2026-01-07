import { useEffect, useMemo, useState } from 'react';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import { OnboardingStaffAchivedColumn } from './OnboardingStaffAchivedColumn';
import { useMenuState } from '../useMenuState';
import WithdrawDialog from './dialogs/withdraw-dialog';
import ContractArchiveImage from '@/assets/contract/Archive-contract.svg';
import ViewAproveSidePanel from './dialogs/View&AproveSidePanel';
import { onBoardingSentToStaffApi } from './api/onboarding-sent-to-staff';
import { getUserAI } from '@/lib/auth';
import { OnboardingSentToStaffItem } from './api/type';
import OnboardingFormSenttoStaffFilter from '../components/OnboardingFormSenttoStaffFilter';
import AuditLogPanel from './Panels/AuditLogPanel';
import { UpdateContractCommunicationStatus } from './api/update-contract-communication-status';
import { toast } from 'react-toastify';

const OnboardingStaffAchived = () => {
  const user = getUserAI();
  const menuState = useMenuState();

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<keyof OnboardingSentToStaffItem>('id');
  const [selectedRows, setSelectedRows] =
    useState<OnboardingSentToStaffItem | null>(null);
  const [archiveModel, setArchiveModel] = useState<boolean>(false);
  const [viewApprove, setViewApprove] = useState<boolean>(false);
  const [totalRecords, setTotalRecords] = useState<number | null>(null);
  const [onboardingData, setOnboardingData] = useState<
    OnboardingSentToStaffItem[]
  >([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const contractTypeList: any = [
    { name: 'Document', value: 'Document' },
    { name: 'Contract', value: 'Contract' },
  ];
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({});

  useEffect(() => {
    setPage(1);
  }, [searchTerm, selectedFilters]);

  useEffect(() => {
    fetchData();
  }, [page, rowsPerPage, order, orderBy, searchTerm, selectedFilters]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const payload = {
        isArchived: true,
        tenantID: user?.tenantId || '',
        page,
        pageSize: rowsPerPage,
        sortBy: orderBy || 'createdAt',
        sortDirection: order === 'asc' ? 'ASC' : 'DESC',
        search: searchTerm,
        type: selectedFilters?.contract?.includes('All')
          ? ''
          : selectedFilters?.contract?.[0],
        statusIds: '',
      };

      const { data, totalRecords } = await onBoardingSentToStaffApi(payload);

      if (data) {
        let normalizedData: OnboardingSentToStaffItem[] = [];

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
        setOnboardingData(normalizedData);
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

  const actions = useMemo(
    () => [
      {
        key: 'view',
        text: 'View',
        action: (row: OnboardingSentToStaffItem) => {
          setSelectedRows(row);
          setViewApprove(true);
        },
        mode: 'view',
      },
      {
        key: 'edit',
        text: 'UnArchive',
        action: (row: OnboardingSentToStaffItem) => {
          setSelectedRows(row);
          setArchiveModel(true);
        },
        mode: 'edit',
      },
      {
        key: 'edit',
        text: 'Audit History',
        action: (row: OnboardingSentToStaffItem) => {
          setSelectedRows(row);
          menuState.setDocumentType('auditLog');
        },
        mode: 'edit',
      },
    ],
    [],
  );

  const archiveAction = [
    {
      label: 'No, Cancel',
      onClick: () => setArchiveModel(false),
      variant: 'none',
      disabled: isLoading,
    },
    {
      label: 'Ok Unarchive it',
      onClick: () => {
        handleWithdraw(
          '00000000-0000-0000-0000-000000000000',
          'UnArchived',
          false,
        );
      },
      variant: 'danger',
      disabled: isLoading,
    },
  ];

  const handleWithdraw = async (
    statusId: string,
    comment: string,
    isArchive: boolean = false,
  ) => {
    setIsLoading(true);
    try {
      const res: any = await UpdateContractCommunicationStatus(
        selectedRows?.id || null,
        user?.id,
        statusId,
        isArchive,
        comment,
      );

      if (res?.success) {
        fetchData();
        setArchiveModel(false);
        toast.success(res?.message);
      } else {
        toast.error(res?.message);
      }
      setIsLoading(false);
    } catch (err) {
      toast.error('Status not update.');
      console.error('Error fetching token:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <TableFilterSection
        isFilter={true}
        onSearchChange={handleSearchChange}
        isBulkAction={false}
        selectedRowsCount={selectedRows ? 1 : 0}
        searchPlaceholderText="Search by employee document and contract"
        filterComponent={
          <OnboardingFormSenttoStaffFilter
            isStatus={false}
            contractTypeList={contractTypeList}
            selectedFilters={selectedFilters}
            setSelectedFilters={setSelectedFilters}
          />
        }
      />

      <CommonTable<OnboardingSentToStaffItem>
        isLoader={loading}
        columns={OnboardingStaffAchivedColumn}
        data={onboardingData}
        idKey="id"
        page={page}
        rowsPerPage={rowsPerPage}
        totalRows={totalRecords || 0}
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

      {archiveModel && (
        <WithdrawDialog
          onClose={() => setArchiveModel(false)}
          open={archiveModel}
          image={ContractArchiveImage}
          title="Are you sure you want to unarchive?"
          actions={archiveAction}
        />
      )}

      {viewApprove && (
        <ViewAproveSidePanel
          isView={true}
          open={viewApprove}
          close={() => setViewApprove(false)}
          save={() => {
            setViewApprove(false);
          }}
          selectedRows={selectedRows}
        />
      )}

      {menuState.document.auditLog && (
        <AuditLogPanel menuState={menuState} selectedRows={selectedRows} />
      )}
    </>
  );
};

export default OnboardingStaffAchived;
