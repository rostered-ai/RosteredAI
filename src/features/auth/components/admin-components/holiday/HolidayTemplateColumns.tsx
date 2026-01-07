import { TableColumn } from '@/components/ui/admin-common-table/admin-common-table';
import { Holidays } from './type';
import { HolidayList } from './HolidayList';
import { useState } from 'react';

export const holidayTemplateColumns: TableColumn<Holidays>[] = [
  {
    id: 'templateName',
    label: 'Template Name',
    sortable: true,
    customRender: (row) => (
      <span className="wrap-text">{row.templateName}</span>
    ),
  },
  {
    id: 'year',
    label: 'Year',
    sortable: true,
  },
  {
    id: 'holidayDateLists',
    label: 'Holidays',
    sortable: false,
    customRender: (row) => <HolidayDateLists row={row} />,
  },
  {
    id: 'isActive',
    label: 'Status',
    sortable: true,
    customRender: (row) =>
      row.isActive ? (
        <p className="text-sm text-green">Active</p>
      ) : (
        <p className="text-sm text-primaryRed">Not Active</p>
      ),
  },
];

export const HolidayDateLists = (row: any) => {
  let data = row?.row;
  const [showHolidayList, setShowHolidayList] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setShowHolidayList(true)}
        style={{
          color: '#1976d2',
          cursor: 'pointer',
          background: 'none',
          border: 'none',
          padding: 0,
          font: 'inherit',
          textDecoration: 'underline',
        }}
      >
        {data.holidayDateLists.length}
      </button>
      {showHolidayList && (
        <HolidayList
          open={showHolidayList}
          onClose={() => setShowHolidayList(false)}
          holidayDetails={data}
        />
      )}
    </>
  );
};
