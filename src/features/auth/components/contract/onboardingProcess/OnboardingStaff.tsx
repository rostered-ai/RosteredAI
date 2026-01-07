/* eslint-disable */
import { useEffect, useMemo, useState } from 'react';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import {
  OnboardingStaffColumn,
  OnboardingStaffProfileColumn,
} from './OnboardingStaffColumn';
import { useMenuState } from '../useMenuState';
import WithdrawDialog from './dialogs/withdraw-dialog';
import WithdrawImage from '@/assets/contract/withdraw-icon.svg';
import SmallBottomSidePanel from '../common/SmallBottomSidePanel';
import ContractArchiveImage from '@/assets/contract/Archive-contract.svg';
import ViewAproveSidePanel from './dialogs/View&AproveSidePanel';
import { onBoardingSentToStaffApi } from './api/onboarding-sent-to-staff';
import { getUserAI } from '@/lib/auth';
import { OnboardingSentToStaffItem } from './api/type';
import OnboardingFormSenttoStaffFilter from '../components/OnboardingFormSenttoStaffFilter';
import { getData } from '@/services/apiservices';
import AuditLogPanel from './Panels/AuditLogPanel';
import { UpdateContractCommunicationStatus } from './api/update-contract-communication-status';
import { toast } from 'react-toastify';

export interface OnboardingStaffProps {
  isFilter?: boolean;
  type?: string;
  staffUserId?: string;
  refresh?: number;
}

interface StatusItem {
  statusName: string;
  [key: string]: any;
}

const OnboardingStaff = ({
  isFilter = true,
  type = '',
  staffUserId = '',
  refresh = 0,
}: OnboardingStaffProps) => {
  const user = getUserAI();
  const menuState = useMenuState();

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<keyof OnboardingSentToStaffItem>('id');
  const [selectedRows, setSelectedRows] =
    useState<OnboardingSentToStaffItem | null>(null);
  const [withdrawModel, setWithdrawModel] = useState<boolean>(false);
  const [reSendModel, setReSendModel] = useState<boolean>(false);
  const [archiveModel, setArchiveModel] = useState<boolean>(false);
  const [requestChange, setRequestChange] = useState(false);
  const [viewApprove, setViewApprove] = useState<boolean>(false);
  const [totalRecords, setTotalRecords] = useState<number | null>(null);
  const [onboardingData, setOnboardingData] = useState<
    OnboardingSentToStaffItem[]
  >([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusList, setStatusList] = useState<any[]>([]);
  const [contractTypeList, setContractTypeList] = useState<any[]>([
    { name: 'Document', value: 'Document' },
    { name: 'Contract', value: 'Contract' },
  ]);
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({});

  useEffect(() => {
    const fetchList = async () => {
      try {
        const responseStatus: StatusItem[] = await getData(
          'staff',
          `/api/Contract/get-all-contract-status-master`,
        );
        const neededStatus = new Set([
          'Withdraw',
          'Signed',
          'Pending',
          'Completed',
        ]);
        const filtered = responseStatus.filter((item) =>
          neededStatus.has(item.statusName),
        );
        setStatusList(filtered);
      } catch (error) {
        console.error('Error fetching areas:', error);
      }
    };
    fetchList();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, selectedFilters]);

  useEffect(() => {
    fetchData();
  }, [page, rowsPerPage, order, orderBy, searchTerm, selectedFilters, refresh]);

  useEffect(() => {
    if (staffUserId) fetchData();
  }, [staffUserId]);

  const fetchData = async () => {
    setLoading(true);
    let listType = '';
    if (type === '') {
      listType = selectedFilters?.contract?.includes('All')
        ? ''
        : selectedFilters?.contract?.[0];
    } else {
      listType = type;
    }
    try {
      const payload = {
        tenantID: user?.tenantId || '',
        page,
        pageSize: rowsPerPage,
        sortBy: orderBy || 'createdAt', // ensure column name is passed correctly
        sortDirection: order === 'asc' ? 'ASC' : 'DESC',
        search: searchTerm,
        type: listType,
        userId: staffUserId || '00000000-0000-0000-0000-000000000000',
        statusIds:
          selectedFilters.status && selectedFilters.status?.[0] === 'All'
            ? ''
            : getStatusId(selectedFilters.status),
      };

      const { data, totalRecords } = await onBoardingSentToStaffApi(payload);

      if (data) {
        const normalizedData: OnboardingSentToStaffItem[] = Array.isArray(data)
          ? data
          : typeof data === 'object' && data !== null && 'items' in data
            ? (data as any).items || []
            : [];
        setOnboardingData(normalizedData);
        setTotalRecords(totalRecords || 0);
      }
    } catch (error) {
      console.error('Error fetching onboarding data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusId = (status: any) => {
    if (status) {
      const matchedIds = statusList
        .filter((item) => status.includes(item.statusName))
        .map((item) => item.id);
      return matchedIds?.join(',') || '';
    } else {
      return '';
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  const actions = useMemo(() => {
    const baseActions = [
      {
        key: 'edit',
        text: 'Withdraw',
        action: (row: OnboardingSentToStaffItem) => {
          setSelectedRows(row);
          setWithdrawModel(true);
        },
        disable: (row: OnboardingSentToStaffItem) =>
          row.status.statusName === 'Signed' ||
          row.status.statusName === 'Withdraw' ||
          row.status.statusName === 'Completed',
        mode: 'edit',
      },
      {
        key: 'edit',
        text: 'View & Approve',
        action: (row: OnboardingSentToStaffItem) => {
          setSelectedRows(row);
          setViewApprove(true);
        },
        disable: (row: OnboardingSentToStaffItem) =>
          row.status.statusName === 'Pending' ||
          row.status.statusName === 'Withdraw' ||
          row.status.statusName === 'Completed',
        mode: 'edit',
      },
      {
        key: 'edit',
        text: 'Resend',
        action: (row: OnboardingSentToStaffItem) => {
          setSelectedRows(row);
          setReSendModel(true);
        },
        disable: (row: OnboardingSentToStaffItem) =>
          row.status.statusName === 'Pending' ||
          row.status.statusName === 'Signed' ||
          row.status.statusName === 'Completed',
        mode: 'edit',
      },
      {
        key: 'edit',
        text: 'Archive',
        action: (row: OnboardingSentToStaffItem) => {
          setSelectedRows(row);
          setArchiveModel(true);
        },
        disable: (row: OnboardingSentToStaffItem) =>
          row.status.statusName === 'Pending' ||
          row.status.statusName === 'Signed' ||
          row.status.statusName === 'Withdraw',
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
    ];
    if (!isFilter) {
      return baseActions.filter((a) => a.text !== 'Archive');
    }
    return baseActions;
  }, [isFilter]);

  const withdrawAction = [
    {
      label: 'No, Cancel',
      onClick: () => setWithdrawModel(false),
      variant: 'none',
      disabled: isLoading,
    },
    {
      label: 'Ok Withdraw it',
      onClick: () => {
        handleWithdraw(
          '08a46c78-cc9e-44d5-8582-2373e8360d2c',
          false,
          'Withdraw',
        );
      },
      variant: 'primary',
      disabled: isLoading,
    },
  ];

  const reSendAction = [
    {
      label: 'No, Cancel',
      onClick: () => setReSendModel(false),
      variant: 'none',
      disabled: isLoading,
    },
    {
      label: 'Ok Resend it',
      onClick: () => {
        handleWithdraw('1b3a2ac7-cf3c-4ca1-908d-9be5d8290d6e', false, 'Resend');
      },
      variant: 'primary',
      disabled: isLoading,
    },
  ];

  const archiveAction = [
    {
      label: 'No, Cancel',
      onClick: () => setArchiveModel(false),
      variant: 'none',
      disabled: isLoading,
    },
    {
      label: 'Ok Archive it',
      onClick: () => {
        handleWithdraw('00000000-0000-0000-0000-000000000000', true, 'Archive');
      },
      variant: 'danger',
      disabled: isLoading,
    },
  ];

  const handleWithdraw = async (
    statusId: string,
    isArchive: boolean = false,
    comment: string,
  ) => {
    setIsLoading(true);
    try {
      const res: any = await UpdateContractCommunicationStatus(
        selectedRows && selectedRows.id,
        user?.id,
        statusId,
        isArchive,
        comment,
      );

      if (res?.success) {
        fetchData();
        setWithdrawModel(false);
        setReSendModel(false);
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
      {isFilter && (
        <TableFilterSection
          isFilter={true}
          onSearchChange={handleSearchChange}
          isBulkAction={false}
          selectedRowsCount={selectedRows ? 1 : 0}
          searchPlaceholderText="Search by employee document and contract"
          filterComponent={
            <OnboardingFormSenttoStaffFilter
              statusList={statusList}
              contractTypeList={contractTypeList}
              selectedFilters={selectedFilters}
              setSelectedFilters={setSelectedFilters}
            />
          }
        />
      )}

      <CommonTable<OnboardingSentToStaffItem>
        isLoader={loading}
        columns={
          isFilter ? OnboardingStaffColumn : OnboardingStaffProfileColumn
        }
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

      {withdrawModel && (
        <WithdrawDialog
          onClose={() => setWithdrawModel(false)}
          open={withdrawModel}
          image={WithdrawImage}
          title="Are you sure you want to Withdraw?"
          actions={withdrawAction}
        />
      )}

      {reSendModel && (
        <WithdrawDialog
          onClose={() => setReSendModel(false)}
          open={reSendModel}
          image={WithdrawImage}
          title="Are you sure you want to Resend?"
          actions={reSendAction}
        />
      )}

      {archiveModel && (
        <WithdrawDialog
          onClose={() => setArchiveModel(false)}
          open={archiveModel}
          image={ContractArchiveImage}
          title="Are you sure you want to archive?"
          actions={archiveAction}
        />
      )}

      {viewApprove && (
        <ViewAproveSidePanel
          open={viewApprove}
          close={() => setViewApprove(false)}
          save={() => {
            fetchData();
            setViewApprove(false);
          }}
          selectedRows={selectedRows}
        />
      )}

      {menuState.document.auditLog && (
        <AuditLogPanel menuState={menuState} selectedRows={selectedRows} />
      )}

      {requestChange && (
        <SmallBottomSidePanel
          width="xl"
          title="Give Changes Instructions"
          open={requestChange}
          onClose={() => setRequestChange(false)}
          onCheckboxChange={() => {}}
          checkboxValue={false}
          checkboxLabel="Notify 23Digital to Changes Requests"
          hideChildren={false}
          requiredSign={false}
          actions={[
            {
              label: 'Cancel',
              variant: 'light-dark',
              onClick: () => {
                setRequestChange(false);
              },
              disabled: false,
            },
            {
              label: false
                ? 'Declining...'
                : 'Resend with Changes Instructions ',
              variant: 'danger',
              onClick: () => {},
              disabled: false,
            },
          ]}
        />
      )}
    </>
  );
};

export default OnboardingStaff;
