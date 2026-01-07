import { Holiday } from './type';
import { formatCustomDate } from '@/utils/dateRange';

export const holidayColumnsOption: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: Holiday) => JSX.Element | string;
}[] = [
  {
    id: 'holidayname',
    label: 'Holiday Name',
    sortable: true,
    customRender: (row) => {
      return <span className="wrap-text">{row?.holidayname || '-'}</span>;
    },
  },
  {
    id: 'date',
    label: 'Date',
    sortable: true,
    customRender: (row) => (
      <span className="wrap-text">{formatCustomDate(row.date)}</span>
    ),
  },
  {
    id: 'isAdminHoliday',
    label: 'Type',
    sortable: true,
    customRender: (row) => (
      <span className="wrap-text">
        {row?.isAdminHoliday ? 'Public Holiday' : 'Custom Holiday'}
      </span>
    ),
  },
  {
    id: 'locations',
    label: 'Locations',
    sortable: false,
    customRender: (row) => (
      <span className="wrap-text">
        {row?.locations?.map((loc) => loc.locationName).join(', ') || '-'}
      </span>
    ),
  },
];
