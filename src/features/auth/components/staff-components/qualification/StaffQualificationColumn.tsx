import dayjs from 'dayjs';
import { useState } from 'react';
import Menu from '@mui/material/Menu';
import AttachedIcon from '@/assets/unavailability-request-icons/attachedIcon.svg';
import { EllipsisTooltip } from '@/features/auth/components/admin-components/table-column-options';

export const StaffQualificationColumns: {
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
    id: 'registrationNumber',
    label: 'Reference Number',
    sortable: true,
    customRender: (row) => <p>{row?.registrationNumber}</p>,
  },
  {
    id: 'issueDate',
    label: 'Issue Date',
    sortable: true,
    customRender: (row) => (
      <p>{row?.issueDate ? dayjs(row.issueDate).format('DD/MM/YYYY') : '-'}</p>
    ),
  },
  {
    id: 'expiryDate',
    label: 'Expiry Date',
    sortable: false,
    customRender: (row) => (
      <p>
        {row?.expiryDate ? dayjs(row.expiryDate).format('DD/MM/YYYY') : '-'}
      </p>
    ),
  },
  {
    id: 'status',
    label: 'Status',
    sortable: false,
    customRender: (row) => {
      const status = row?.status;
      if (status === 'Requested') {
        return (
          <span className="flex items-center w-fit gap-1 rounded-full border border-yellow bg-white px-3 py-1 text-sm text-yellow">
            <span>Requested</span>
          </span>
        );
      }
      if (status === 'PendingApproval') {
        return (
          <span className="flex items-center w-fit gap-1 rounded-full border border-yellow bg-white px-3 py-1 text-sm text-yellow">
            <span>Pending Verification</span>
          </span>
        );
      }
      if (status === 'ExpiringSoon') {
        return (
          <span className="flex items-center w-fit gap-1 rounded-full border border-[#B59F78] bg-white px-3 py-1 text-sm text-[#B59F78]">
            <span>Expiring Soon</span>
          </span>
        );
      }
      if (status === 'Approved') {
        return (
          <span
            className="flex items-center w-fit gap-1 rounded-full border bg-white px-3 py-1 text-sm text-[#16C47F]"
            style={{ borderColor: '#16C47F' }}
          >
            <span>Approved</span>
          </span>
        );
      }
      if (status === 'Rejected') {
        return (
          <span
            className="flex items-center w-fit gap-1 rounded-full px-3 py-1 border text-sm text-[#FF204E]"
            style={{ borderColor: '#FF204E' }}
          >
            <span>Rejected</span>
          </span>
        );
      }
      return <span>-</span>;
    },
  },
  {
    id: 'attachments',
    label: 'Attachments',
    sortable: false,
    customRender: (row) => <AttachmentRender files={row.attachments || []} />,
  },
  {
    id: 'note',
    label: 'Note',
    sortable: false,
    customRender: (row) =>
      row.note ? <NoteRender note={row} /> : <span>-</span>,
  },
];

const NoteRender = ({ note }: { note: any }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(e.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="text-sm font-medium text-primaryBlue cursor-pointer"
      >
        Yes
      </button>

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
        slotProps={{
          paper: {
            sx: {
              marginTop: '4px',
              borderRadius: '8px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
              minWidth: '280px',
              maxWidth: '400px',
            },
          },
        }}
      >
        <div className="p-4">
          <h3 className="text-base font-normal mb-2">
            {note?.qualificationName} Note:
          </h3>
          <div className="border-t -mx-4 px-4 pt-2">
            <p className="text-sm text-gray-700">
              {note?.note || 'No note available'}
            </p>
          </div>
        </div>
      </Menu>
    </>
  );
};

export const AttachmentRender = ({ files }: { files: any[] }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  if (!files || files.length === 0) return <p>-</p>;

  return (
    <div className="relative flex items-center gap-2">
      {files.length === 1 && (
        <button
          type="button"
          className="cursor-pointer rounded-3xl bg-[#e5f8fb] px-4 py-2 text-primaryBlue underline hover:bg-[#d0f0f6] transition"
          onClick={handleClick}
        >
          {files.length}
        </button>
      )}

      {files.length > 1 && (
        <button
          type="button"
          className="cursor-pointer rounded-3xl bg-[#e5f8fb] px-4 py-2 text-primaryBlue underline hover:bg-[#d0f0f6] transition"
          onClick={handleClick}
        >
          {files.length - 1}+
        </button>
      )}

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
        slotProps={{
          paper: {
            sx: {
              borderRadius: '8px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
              padding: '8px',
            },
          },
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          {files.map((item) => (
            <a
              key={item?.fileName}
              href={item.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition min-w-[140px]"
            >
              <img src={AttachedIcon} alt="" className="w-10 h-10" />
              <div className="flex flex-col">
                <p className="text-sm font-medium text-gray-800 truncate max-w-[100px]">
                  {item.fileName}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">
                    {item.fileSize || '12kb'}
                  </span>
                  <span className="text-xs text-primaryBlue cursor-pointer">
                    Preview
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </Menu>
    </div>
  );
};
