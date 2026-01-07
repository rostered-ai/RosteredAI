import React, { useMemo, useState } from 'react';
import CommonTable, {
  TableAction,
  TableColumn,
} from '@/components/ui/admin-common-table/admin-common-table';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

export interface OnboardingStaffData {
  id: number;
  document: string;
  type: string;
  sentto: string;
  senton: string;
  status: 'Pending' | 'Signed' | 'Withdrawn' | 'Completed';
  dateActioned: string;
}

export const OnboardingStaffColumn: TableColumn<OnboardingStaffData>[] = [
  {
    id: 'document',
    label: 'Contracts/Document',
    sortable: true,
  },
  {
    id: 'type',
    label: 'Type',
    sortable: true,
  },
  {
    id: 'sentto',
    label: 'Sent to',
    sortable: true,
  },
  {
    id: 'senton',
    label: 'Sent on',
    sortable: true,
  },
  {
    id: 'status',
    label: 'Status',
    sortable: true,
  },
  {
    id: 'dateActioned',
    label: 'Date Actioned',
    sortable: true,
  },
];

const ViewAproveSidePanelList = ({
  open,
  close,
}: {
  open: boolean;
  close: () => void;
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<keyof OnboardingStaffData>('id');
  const [modals, setModals] = useState({
    withdraw: false,
    requestChange: false,
    archive: false,
    viewApprove: false,
  });

  const openModal = (key: keyof typeof modals) =>
    setModals((prev) => ({ ...prev, [key]: true }));

  const staticData: OnboardingStaffData[] = [
    {
      id: 1,
      document: 'Appropriate Workplace Behaviour Policy',
      type: 'Document',
      sentto: 'Sophia Gray',
      senton: 'Fri, 20 Dec 2024',
      status: 'Pending',
      dateActioned: 'Fri, 20 Dec 2024',
    },
    {
      id: 2,
      document: 'Contract – Rostered.ai',
      type: 'Contract',
      sentto: 'Grace Harris',
      senton: 'Fri, 20 Dec 2024',
      status: 'Signed',
      dateActioned: 'Fri, 20 Dec 2024',
    },
    {
      id: 3,
      document: 'Generic Leave Policy',
      type: 'Document',
      sentto: 'Grace Harris',
      senton: 'Fri, 20 Dec 2024',
      status: 'Withdrawn',
      dateActioned: 'Fri, 20 Dec 2024',
    },
    {
      id: 4,
      document: 'Generic Leave Policy',
      type: 'Document',
      sentto: 'Grace Harris',
      senton: 'Fri, 20 Dec 2024',
      status: 'Completed',
      dateActioned: 'Fri, 20 Dec 2024',
    },
  ];

  const actions: TableAction<OnboardingStaffData>[] = useMemo(
    () => [
      {
        key: 'withdraw',
        text: 'Withdraw',
        action: () => openModal('withdraw'),
        disable: (row) =>
          ['Signed', 'Withdrawn', 'Completed'].includes(row.status),
        mode: 'edit',
      },
      {
        key: 'requestChange',
        text: 'Request Changes',
        action: () => openModal('requestChange'),
        disable: (row) =>
          ['Pending', 'Withdrawn', 'Completed'].includes(row.status),
        mode: 'edit',
      },
      {
        key: 'viewApprove',
        text: 'View & Approve',
        action: () => openModal('viewApprove'),
        disable: (row) =>
          ['Pending', 'Withdrawn', 'Completed'].includes(row.status),
        mode: 'edit',
      },
      {
        key: 'archive',
        text: 'Archive',
        action: () => openModal('archive'),
        disable: (row) =>
          ['Pending', 'Signed', 'Withdrawn'].includes(row.status),
        mode: 'edit',
      },
    ],
    [],
  );

  return (
    <PrimaryOffCanvas
      title="View & Approve"
      open={open}
      onClose={close}
      width="xl"
      actions={[
        {
          label: 'Withdraw',
          variant: 'light-red',
          onClick: () => openModal('withdraw'),
          type: 'button',
        },
        {
          label: 'Request Changes',
          onClick: () => openModal('requestChange'),
          variant: 'light',
          type: 'button',
        },
        {
          label: 'Approve',
          onClick: () => openModal('viewApprove'),
          variant: 'green',
          type: 'button',
        },
      ]}
    >
      <CommonTable<OnboardingStaffData>
        columns={OnboardingStaffColumn}
        data={staticData}
        idKey="id"
        page={page}
        rowsPerPage={rowsPerPage}
        totalRows={staticData.length}
        order={order}
        orderBy={orderBy}
        onPageChange={(_, newPage) => setPage(newPage)}
        onRowsPerPageChange={setRowsPerPage}
        onRequestSort={(property) => {
          const isAsc = orderBy === property && order === 'asc';
          setOrder(isAsc ? 'desc' : 'asc');
          setOrderBy(property);
        }}
        actions={actions}
      />
    </PrimaryOffCanvas>
  );
};

export default ViewAproveSidePanelList;
