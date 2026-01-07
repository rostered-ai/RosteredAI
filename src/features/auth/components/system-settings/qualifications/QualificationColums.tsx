import { useState } from 'react';
import AreasDialog from './components/AreasDialog';
import StaffListDialog from './components/StaffListDialog';
import { EllipsisTooltip } from '../../admin-components/table-column-options';

export const QualificationColumns: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'qualificationName',
    label: 'Name',
    sortable: true,
    customRender: (row) => (
      <EllipsisTooltip>{row.qualificationName || '-'}</EllipsisTooltip>
    ),
  },
  {
    id: 'qualificationType',
    label: 'Type',
    sortable: true,
    customRender: (row) => <p>{row.qualificationType}</p>,
  },
  {
    id: 'defaultValidity',
    label: 'Validity',
    sortable: true,
    customRender: (row) => <p>{row.defaultValidity}</p>,
  },
  {
    id: 'maximumHours',
    label: 'Maximum Hours',
    sortable: false,
    customRender: (row) => <p>{row.maximumHours}hrs (weekly)</p>,
  },
  {
    id: 'qualificationStaffDetails',
    label: 'Staff',
    sortable: false,
    customRender: (row) =>
      row?.qualificationStaffDetails?.length > 0 ? (
        <StaffCount row={row} />
      ) : (
        <p className="text-sm cursor-pointer">0</p>
      ),
  },
  {
    id: 'qualificationAreaDetails',
    label: 'Areas',
    sortable: false,
    customRender: (row) =>
      row?.qualificationAreaDetails?.length > 0 ? (
        <AreasCount row={row} />
      ) : (
        <p className="text-sm cursor-pointer">0</p>
      ),
  },
  {
    id: 'addRemoveStaffToAreaAuto',
    label: 'Automatically Assign Area',
    sortable: false,
    customRender: (row) => <p>{row.addRemoveStaffToAreaAuto ? 'Yes' : 'No'}</p>,
  },
  {
    id: 'blockStaffRoaster',
    label: 'Block Roster Publishing',
    sortable: false,
    customRender: (row) => <p>{row.blockStaffRoaster ? 'Yes' : 'No'}</p>,
  },
];
const StaffCount = ({ row }: { row: any }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div
        onClick={() => setIsOpen(true)}
        style={{
          cursor: 'pointer',
          color: '#1976d2',
          textDecoration: 'underline',
        }}
      >
        {row?.qualificationStaffDetails?.length > 0
          ? row?.qualificationStaffDetails?.length
          : 0}
      </div>

      <StaffListDialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        staffData={row}
      />
    </>
  );
};

const AreasCount = ({ row }: { row: any }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div
        onClick={() => setIsOpen(true)}
        style={{
          cursor: 'pointer',
          color: '#1976d2',
          textDecoration: 'underline',
        }}
      >
        {row?.qualificationAreaDetails?.length || 0}
      </div>

      <AreasDialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        areaData={row}
      />
    </>
  );
};
