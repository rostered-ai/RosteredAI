import { ExtraHolidayRow } from './type';
import { TableColumn } from '@/components/ui/admin-common-table/admin-common-table';
import { formatCustomDate } from '@/utils/dateRange';

export const ExtraHolidayTemplateColumns: TableColumn<ExtraHolidayRow>[] = [
  {
    id: 'holidayName',
    label: 'Holiday Name',
    sortable: false,
    customRender: (row) => <span className="wrap-text">{row.holidayName}</span>,
  },
  {
    id: 'date',
    label: 'Date',
    sortable: false,
    customRender: (row) => (
      <span className="wrap-text">{formatCustomDate(row.date)}</span>
    ),
  },
];
