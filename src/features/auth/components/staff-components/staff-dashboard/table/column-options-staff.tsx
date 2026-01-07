/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Popover } from '@mui/material';
import moment from 'moment';
import React, { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import LastLoginStaffIcon from '../../../../../../assets/LastLoginStaffIcon.svg';
import { useStaff } from '../../reuseablestores';
import LocationAreaRenderer from '../components/LocationAreaRenderer';
import { usePermission } from '@/hooks/usePermission';
const StaffNameCell: React.FC<any> = ({ row }) => {
  const { changeValueStaff } = useStaff();
  const staffPermission = usePermission('Staff Details/Profile');

  const navigate = useNavigate();
  const handleClick = useCallback(() => {
    changeValueStaff(row); // this should update Zustand store
    localStorage.setItem('selectedStaff', row.tblStaffId);
    navigate('/app/staff-details');
  }, [row]);

  return (
    <div
      className={staffPermission?.isView ? 'cursor-pointer' : ''}
      onClick={staffPermission?.isView ? handleClick : () => {}}
    >
      <div>{`${row.firstName || ''} ${row.lastName || ''}`.trim()}</div>

      {row.userInvitedOrNot && (
        <div style={{ color: 'red', fontSize: '12px' }}>
          {row.invitationStatus === 0
            ? 'Not Invited'
            : row.invitationStatus === 1
              ? 'Invited'
              : ''}
        </div>
      )}
    </div>
  );
};
export const columnOptionsStaff: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'firstName',
    label: 'First Name',
    sortable: true,
    customRender: (row) => <StaffNameCell row={row} />,
  },
  {
    id: 'passCode',
    label: 'Passcode',
    sortable: false,
    customRender: (row) => (row.payrollId ? '****' : '-'), // Render "****" for Passcode
  },
  {
    id: 'payrollId',
    label: 'Payroll ID',
    sortable: true,
    customRender: (row) => row.payrollId || '-', // Render "-" if no data
  },
  {
    id: 'city',
    label: 'Area/Location',
    sortable: false,
    customRender: (row) => <LocationAreaRenderer {...row} />,
  },
  {
    id: 'position',
    label: 'Position',
    sortable: true,
    customRender: (row) => row.position || '-', // Render "-" if no data
  },
  {
    id: 'tags',
    label: 'Tags',
    sortable: true,
    customRender: (row) => <TagRenderer tags={row.tags} />, // Use TagRenderer for tags
  },
  // {
  //   id: 'qualification',
  //   label: 'Qualifications',
  //   sortable: true,
  //   customRender: (row) => row.qualification || 'None', // Render "none" if no data
  // },
  {
    id: 'payRate',
    label: 'Pay Rate',
    sortable: true,
    customRender: (row) =>
      row.payRate ? `$${parseFloat(row.payRate).toFixed(2)}/hour` : '-', // Format as "$25.00/hour" or "-"
  },
  {
    id: 'lastLogin',
    label: 'Last Login',
    sortable: true,
    customRender: (row) => {
      if (!row.lastLogin) return '-'; // Render "-" if no data
      const diffInDays = moment().diff(moment(row.lastLogin), 'days');
      const renderText = () => {
        if (diffInDays < 7) {
          return `${diffInDays} day${diffInDays > 1 ? 's' : ''}`;
        }
        if (diffInDays < 30) {
          return `${Math.floor(diffInDays / 7)}+ wk${Math.floor(diffInDays / 7) > 1 ? 's' : ''}`;
        }
        return `${Math.floor(diffInDays / 30)}+ mo${Math.floor(diffInDays / 30) > 1 ? 's' : ''}`;
      };

      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <img
            src={LastLoginStaffIcon}
            alt="Last Login Icon"
            style={{ width: '16px', height: '16px' }}
          />
          <span>{renderText()}</span>
        </div>
      );
    },
  },
];

const TagRenderer = ({ tags }: { tags: any[] }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  if (!tags || tags.length === 0) return <p>-</p>;

  if (tags.length === 1) {
    return (
      <div
        style={{ backgroundColor: tags[0].color }}
        className="mt-1 w-fit rounded-3xl px-4 py-2 text-center"
      >
        {tags[0].tag[0]}
      </div>
    );
  }

  return (
    <div className="-ml-1 flex items-center gap-2">
      <div
        className="  w-fit rounded-3xl px-4 py-2 text-center"
        style={{ backgroundColor: tags[0].color }}
      >
        {tags[0].tag[0]}
      </div>
      <div
        className=" flex cursor-pointer items-center justify-center rounded-3xl bg-[#e5f8fb] px-4 py-2 text-primaryBlue underline"
        onClick={handleClick}
      >
        {tags.length > 2 ? 2 : tags.length > 1 ? 1 : 0}+
      </div>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        sx={{ marginTop: '5px' }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: '10px',
            },
          },
        }}
      >
        <div
          className={`grid p-2 ${
            tags.length - 1 === 1 ? 'grid-cols-1' : 'grid-cols-2'
          } gap-2 ${tags.length - 1 === 1 ? 'min-w-[50px] max-w-[200px]' : 'min-w-[50px] max-w-[250px]'}`}
        >
          {tags.slice(1).map((tagObj, i) => (
            <div
              key={i}
              className="w-fit rounded-3xl px-4 py-2 text-center"
              style={{
                backgroundColor: tagObj.color,
              }}
            >
              {tagObj.tag[0]}
            </div>
          ))}
        </div>
      </Popover>
    </div>
  );
};
