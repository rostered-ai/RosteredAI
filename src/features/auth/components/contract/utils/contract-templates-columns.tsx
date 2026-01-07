import { Avatar, AvatarGroup, Box } from '@mui/material';
import { TagRenderer } from '../../admin-components/table-column-options';
import UserIcon from '@/assets/icons/UserIcon.svg';
import { useState } from 'react';
import AssignedEmployeesList from '../AssignedEmployeesList';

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

export const contractsCommunicationColumnOptions: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'templateName',
    label: 'Contract Name',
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
    id: 'employmentTypes',
    label: 'Employment Type',
    sortable: true,
    customRender: (row) => {
      return (
        <span className="pre-wrap">
          {row?.employmentTypes
            .map((item: any) => item.employmentTypeName)
            .join(', ') || '-'}
        </span>
      );
    },
  },
  {
    id: 'departmentRoles',
    label: 'Role',
    sortable: true,
    customRender: (row) => {
      return (
        <span className="pre-wrap">
          {row?.departmentRoles.map((item: any) => item.roleName).join(', ') ||
            '-'}
        </span>
      );
    },
  },
  {
    id: 'isPDF',
    sortable: true,
    label: 'Contract Type',
    customRender: (row) =>
      !row.isDocument && row.isPDF ? 'Contract Document' : 'Custom Contract',
  },
  {
    id: 'tags',
    label: 'Tags',
    sortable: false,
    customRender: (row) => {
      const tags =
        row?.tags?.split(',').map((tag: string) => {
          const [tagName, tagColor] = tag.split('-');
          return { tag: [tagName], color: tagColor };
        }) || [];

      return <TagRenderer tags={tags} />;
    },
  },
  {
    id: 'assignedEmployees',
    label: 'Assigned Employees',
    sortable: false,
    customRender: (row) => <AssignedEmployees row={row} />,
  },
  {
    id: 'status',
    label: 'Status',
    sortable: true,
    customRender: (row) => row?.status?.statusName || '-',
  },
  {
    id: 'effectiveFromDate',
    label: 'Effective From Date',
    sortable: true,
    customRender: (row) => formatCustomDate(row?.effectiveFromDate) || '-',
  },
  {
    id: 'modifiedOn',
    label: 'Last Updated',
    sortable: true,
    customRender: (row) => formatCustomDate(row?.modifiedOn) || '-',
  },
];

export const AssignedEmployees = (row: any) => {
  const templateName = row?.row?.templateName || '';
  const assignedEmployees = row?.row?.contractCommunicationResponses || [];
  const [open, setOpen] = useState(false);
  const handleOpen = () => setOpen(true);

  return (
    <>
      <Box display="flex" alignItems="center">
        <AvatarGroup
          onClick={handleOpen}
          max={2}
          sx={{
            '& .MuiAvatar-root': {
              border: '3px solid #E6F7FD !important',
              width: 40,
              height: 40,
              bgcolor: '#ffffff',
              cursor: 'pointer',
            },
          }}
          renderSurplus={(surplus) => (
            <Avatar
              variant="circular"
              sx={{
                fontFamily: 'DM Sans',
                width: 40,
                height: 40,
                bgcolor: '#ffffff',
                color: '#01ADEF',
                border: '3px solid #E6F7FD !important',
                fontSize: '14px',
                fontWeight: 400,
              }}
            >
              {surplus}+
            </Avatar>
          )}
        >
          {assignedEmployees?.map((item: any, index: number) => (
            <Avatar
              key={item.id || index}
              alt={item.sentToUser}
              src={UserIcon}
              slotProps={{
                img: {
                  style: { width: '16px', height: '16px' },
                },
              }}
              variant="circular"
            />
          ))}
        </AvatarGroup>
      </Box>

      <AssignedEmployeesList
        open={open}
        onClose={() => setOpen(false)}
        templateName={templateName}
        assignedEmployees={assignedEmployees}
      />
    </>
  );
};
