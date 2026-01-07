import { TableColumn } from '@/components/ui/admin-common-table/admin-common-table';
import { AdminHolidayTemplateTenent } from './type';
import { formatCustomDate } from '@/utils/dateRange';

export const holidayTemplateColumns: TableColumn<AdminHolidayTemplateTenent>[] =
  [
    {
      id: 'holidayName',
      label: 'Holiday Name',
      sortable: true,
      customRender: (row) => (
        <span className="wrap-text">{row.holidayName}</span>
      ),
    },
    {
      id: 'date',
      label: 'Date',
      align: 'right',
      sortable: true,
      customRender: (row) => (
        <span className="wrap-text">{formatCustomDate(row.date)}</span>
      ),
    },
  ];
