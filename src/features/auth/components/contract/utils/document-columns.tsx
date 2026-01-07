import { Document } from '../api/type';
import LocationAreaList from '../documentTemplate/LocationAreaList';

export function formatCustomDate(timestamp?: string | null): string {
  if (!timestamp) return '';

  try {
    // Ensure only microseconds (slice first 26 characters)
    const cleanTimestamp = timestamp.slice(0, 26);

    const date = new Date(cleanTimestamp);

    // Check for invalid date
    if (Number.isNaN(date.getTime())) {
      return '';
    }

    // Format using Intl.DateTimeFormat
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}

export const documentColumnsOption: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: Document) => JSX.Element | string;
}[] = [
  {
    id: 'templateName',
    label: 'Name',
    sortable: true,
    customRender: (row) => {
      return <span className="wrap-text">{row?.templateName || '-'}</span>;
    },
  },
  {
    id: 'version',
    label: 'Version',
    sortable: true,
    customRender: (row) => row?.version || '-',
  },
  {
    id: 'status',
    label: 'Status',
    sortable: true,
    customRender: (row) => row?.status?.statusName || '-',
  },
  {
    id: 'modifiedOn',
    label: 'Last Updated',
    sortable: true,
    customRender: (row) => formatCustomDate(row?.modifiedOn) || '-',
  },
  {
    id: 'areaLocation',
    label: 'Area',
    sortable: false,
    customRender: (row) => <LocationAreaList locationArea={row.areas} />,
  },
];
