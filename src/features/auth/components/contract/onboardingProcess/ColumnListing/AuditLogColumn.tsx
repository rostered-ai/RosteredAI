/* eslint-disable */

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { TableColumn } from '@/components/ui/admin-common-table/admin-common-table';

import { AuditLogData } from '../../types';

dayjs.extend(utc);

function formatAuditDate(dateString?: string): string {
  if (!dateString) return 'N/A';

  const parsed = dayjs.utc(dateString);
  if (!parsed.isValid()) return 'N/A';

  return parsed.format('DD-MM-YYYY - hh:mm:ss A');
}

export const AuditLogColumn: TableColumn<AuditLogData>[] = [
  {
    id: 'actionDate' as keyof AuditLogData,
    label: 'Date Actioned',
    sortable: false,
    align: 'left',
    customRender: (row: AuditLogData) => (
      <span>{formatAuditDate(row?.actionDate)}</span>
    ),
  },
  {
    id: 'actionByUser' as keyof AuditLogData,
    label: 'User',
    sortable: false,
    align: 'left',
    customRender: (row: AuditLogData) => (
      <span>{row?.actionByUser || '-'}</span>
    ),
  },
  {
    id: 'ipAddress' as keyof AuditLogData,
    label: 'IP Address',
    sortable: true,
    align: 'left',
    customRender: (row: AuditLogData) => <span>{row.ipAddress || 'N/A'}</span>,
  },
  {
    id: 'document' as keyof AuditLogData,
    label: 'Document',
    sortable: true,
    align: 'left',
    customRender: (row: AuditLogData) => <span>{row.document || 'N/A'}</span>,
  },
];
