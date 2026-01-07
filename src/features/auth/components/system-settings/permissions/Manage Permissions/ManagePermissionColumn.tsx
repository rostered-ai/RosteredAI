import { useState } from 'react';
import AssignedMemberList from './AssignedMemberList';
import { useAppDispatch } from '@/app/hooks';
import { useSelector } from 'react-redux';
import {
  selectAssignUser,
  selectLoadingAssignedUser,
} from '../redux/permission.slice';

export const ManagePermissionColumn: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'roleName',
    label: 'Name',
    sortable: true,
    customRender: (row) => <p className="wrap-text">{row?.roleName}</p>,
  },
  {
    id: 'description',
    label: 'Description',
    sortable: false,
    customRender: (row) => <p className="wrap-text">{row?.description}</p>,
  },
  {
    id: 'roleType',
    label: 'Type of Role',
    sortable: true,
    customRender: (row) => <p>{row?.roleType}</p>,
  },
  {
    id: 'assignedTo',
    label: 'Assigned To',
    sortable: false,
    customRender: (row) => {
      return row?.assignedUserCount > 0 ? (
        <AssignedTo count={row?.assignedUserCount} roleId={row?.tblRoleId} />
      ) : (
        '-'
      );
    },
  },
];

export const AssignedTo = ({
  count,
  roleId,
}: {
  count: number;
  roleId: string;
}) => {
  const dispatch = useAppDispatch();

  const userData = useSelector(selectAssignUser);

  const loadingAssignedUser = useSelector(selectLoadingAssignedUser);
  const [open, setOpen] = useState(false);
  const handleOpen = () => setOpen(true);

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        style={{
          background: '#E6F4FF',
          padding: '4px 12px',
          borderRadius: '20px',
          color: '#0284C7',
          display: 'inline-block',
          fontSize: '14px',
          cursor: 'pointer',
        }}
        onClick={handleOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleOpen();
          }
        }}
      >
        {count}
      </div>

      {open && (
        <AssignedMemberList
          roleId={roleId}
          open={open}
          onClose={() => setOpen(false)}
          userData={userData?.data}
          loading={loadingAssignedUser}
        />
      )}
    </>
  );
};
