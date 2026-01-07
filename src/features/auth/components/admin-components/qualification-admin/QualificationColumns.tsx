import { Menu } from '@mui/material';
import { useState } from 'react';
import { EllipsisTooltip } from '../table-column-options';

export const QualificationColumns: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'qualificationName',
    label: 'Name',
    sortable: false,
    customRender: (row) => (
      <EllipsisTooltip>{row.qualificationName || '-'}</EllipsisTooltip>
    ),
  },
  {
    id: 'qualificationType',
    label: 'Type',
    sortable: false,
    customRender: (row) => <p className="text-sm">{row.qualificationType}</p>,
  },
  {
    id: 'defaultValidity',
    label: 'Default Validity ',
    sortable: false,
    customRender: (row) =>
      row.defaultValidity === 0 ? (
        <p className="text-sm">N/A (Does not expire)</p>
      ) : (
        <p className="text-sm">{row.defaultValidity} Years</p>
      ),
  },
  {
    id: 'industries',
    label: 'Applicable Industries',
    sortable: false,
    customRender: (row) =>
      row.defaultValidity === 0 ? (
        <IndustryRender industry={row.industries} />
      ) : (
        <p>-</p>
      ),
  },
  {
    id: 'status',
    label: 'Status',
    sortable: true,
    customRender: (row) =>
      row.status ? (
        <p className="text-sm text-green">Active</p>
      ) : (
        <p className="text-sm text-primaryRed">Not Active</p>
      ),
  },
];
const IndustryRender = ({ industry }: { industry: any }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLParagraphElement>) => {
    setAnchorEl(e.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  return (
    <>
      <p className="text-sm  cursor-pointer">
        {industry[0]} {industry.length > 1 ? ',' : ''}{' '}
        {industry.length > 1 ? (
          <span onClick={handleClick} className="text-sm text-primaryBlue">
            {industry.length - 1} more
          </span>
        ) : (
          ''
        )}
      </p>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: {
            marginTop: '4px',
            borderRadius: '8px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            minWidth: '280px',
            maxWidth: '400px',
          },
        }}
      >
        <div className="p-4">
          <h3 className="text-base font-normal mb-2">Applicable Industries:</h3>
          <div className="border-t flex flex-wrap gap-2 -mx-4 px-4 pt-3">
            {industry.slice(1).map((item: any) => (
              <p className="bg-lightBlue rounded-full text-primaryBlue px-3 py-1">
                {item}
              </p>
            ))}
          </div>
        </div>
      </Menu>
    </>
  );
};
