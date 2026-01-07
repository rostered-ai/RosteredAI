import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { TableColumn } from '@/components/ui/admin-common-table/admin-common-table';

import { VersionHistoryData } from './type';

dayjs.extend(utc);

function formatAuditDate(dateString?: string): string {
  if (!dateString) return 'N/A';
  const parsed = dayjs(dateString);
  if (!parsed.isValid()) return 'N/A';
  return parsed.format('hh:mm A, DD MMMM YYYY');
}

export const VersionColumn: TableColumn<VersionHistoryData>[] = [
  {
    id: 'versionNumber',
    label: 'Version',
    sortable: true,
    align: 'left',
    customRender: (row) => (
      <span className="text-sm text-gray-800">{row.versionNumber}</span>
    ),
  },
  {
    id: 'createdByName',
    label: 'User',
    sortable: false,
    align: 'left',
    customRender: (row) => (
      <span className="text-sm text-gray-800">{row.createdByName}</span>
    ),
  },
  {
    id: 'createdOn',
    label: 'Date Actioned',
    sortable: false,
    align: 'left',
    customRender: (row) => (
      <span className="text-sm text-gray-800">
        {formatAuditDate(row.createdOn)}
      </span>
    ),
  },
];
