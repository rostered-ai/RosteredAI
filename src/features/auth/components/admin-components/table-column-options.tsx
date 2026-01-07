/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Tooltip } from '@mui/material';
import moment from 'moment';
import React, { useCallback, useRef, useState } from 'react';

import ActiveIcon from '@/assets/ActiveIcon.svg';
import InactiveIcon from '@/assets/InactiveIcon.svg';
import ScheduleStatusIcon from '@/assets/ScheduleStatusIcon.svg';
import {
  MessageStatus,
  MessageType,
  SystemMessage,
} from '@/types/admin-components-types';
import { capitalizeFirstLetter } from '@/utils/format';

import DemoLogo from '../../../../assets/defaultLogo.jpg';
import { useSocialLoginApi } from '../api/social-login';
import { MuiDialog } from '@/components/ui/primary-mui-dialog';

const BusinessNameCell: React.FC<any> = ({ row }) => {
  const socialLogin = useSocialLoginApi({
    mutationConfig: {
      onSuccess: (data) => {
        if (data.defaultRole !== 'SysAdmin') {
          localStorage.setItem('user', JSON.stringify(data));
          const origin = window.location.origin;

          window.open(`${origin}/app`, '_blank');
        }
      },
    },
  });

  const handleClick = useCallback(() => {
    socialLogin.mutate({
      data: {
        email: row.emailAddress,
        token: '',
      },
    });
  }, [row.emailAddress, socialLogin]);

  return (
    <div className="cursor-pointer " onClick={handleClick}>
      {capitalizeFirstLetter(row.tenantName)}{' '}
    </div>
  );
};

export const columnOptions: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'profileImage',
    label: 'Logo',
    sortable: false,
    customRender: (row) => (
      <img className="h-12" src={row.profileImage || DemoLogo} alt="Logo" />
    ),
  },
  {
    id: 'tenantName',
    label: 'Business Name',
    sortable: true,
    customRender: (row) => <BusinessNameCell row={row} />,
  },

  {
    id: 'contactPersonName',
    label: 'Contact Person',
    sortable: true,
    customRender: (row) => (
      <div className="flex flex-col">
        <div className="flex gap-1">
          <p>{capitalizeFirstLetter(row.contactPersonName)}</p>
          <p>{capitalizeFirstLetter(row.contactPersonLastName)}</p>
        </div>
        <p>{row.contactPersonMobile}</p>
      </div>
    ),
  },
  {
    id: 'createdDate',
    label: 'Created Date',
    sortable: true,
    customRender: (row) => moment(row.createdDate).format('Do MMM YYYY'),
  },
  {
    id: 'locationCount',
    label: 'Locations',
    customRender: (row) =>
      row?.locationCount ? <p>{row?.locationCount}</p> : <p>-</p>,
  },
  {
    id: 'addTagAndColors',
    label: 'Tags',
    sortable: false,
    customRender: (row) => {
      const tags =
        row.addTagAndColors?.split(',').map((tag: string) => {
          const [tagName, tagColor] = tag.split('-');
          return { tag: [tagName], color: tagColor };
        }) || [];

      return <TagRenderer tags={tags} />;
    },
  },
  {
    id: 'state',
    label: 'State',
    customRender: (row) =>
      row?.state ? <p>{row?.state.split('-')[0]}</p> : <p>-</p>,
  },
  {
    id: 'status',
    label: 'Status',
    sortable: true,
    customRender: (row) =>
      row.status === 1 ? (
        <div className="flex items-center gap-1">
          <img src={ActiveIcon} alt="as" />
          <span>Active</span>
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <img src={InactiveIcon} alt="as" />
          <span>Inactive</span>
        </div>
      ),
  },
];

interface Tag {
  tag: string;
  color: string;
}

interface TagModalProps {
  open: boolean;
  onClose: () => void;
  tags: Tag[];
}

const TagModal: React.FC<TagModalProps> = ({ open, onClose, tags }) => {
  return (
    <MuiDialog title="All Tags" open={open} onClose={onClose} actions={[]}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          maxHeight: '300px',
          overflowY: 'auto',
          paddingTop: '8px',
        }}
      >
        {tags.map((tagObj, index) => (
          <div
            key={index}
            className="rounded-full px-3 py-1 text-sm font-medium"
            style={{
              backgroundColor: tagObj.color,
              color: '#222',
              fontFamily: 'DM Sans, sans-serif',
              whiteSpace: 'nowrap',
            }}
          >
            {tagObj.tag}
          </div>
        ))}
      </div>
    </MuiDialog>
  );
};

export const TagRenderer = ({ tags }: { tags: any[] }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  if (!tags || tags.length === 0 || tags[0].color == undefined) return <p>-</p>;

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
    <div className="relative flex items-center gap-2">
      <div
        className="rounded-3xl px-4 py-2 text-sm font-medium text-black"
        style={{ backgroundColor: tags[0]?.color }}
      >
        {tags[0]?.tag}
      </div>

      {tags.length > 1 && (
        <div
          className="cursor-pointer rounded-3xl bg-[#e5f8fb] px-4 py-2 text-primaryBlue underline hover:bg-[#d0f0f6] transition"
          onClick={handleClick}
        >
          +{tags.length - 1}
        </div>
      )}

      <TagModal open={open} onClose={handleClose} tags={tags} />
    </div>
  );
};

export const userColumnOptions: {
  id: any;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'firstName',
    label: 'Name',
    customRender: (row) => (
      <div className="flex gap-1">
        <p>{row.firstName}</p>
        <p>{row.lastName}</p>
      </div>
    ),
  },
  { id: 'emailAddress', label: 'Email' },
  {
    id: 'mobileNumber',
    label: 'Mobile',
    customRender: (row) =>
      row?.mobileNumber ? <p>{row?.mobileNumber}</p> : <p>Not Available</p>,
  },
  {
    id: 'status',
    label: 'Status',
    customRender: (row) =>
      row.status === 1 ? (
        <div className="flex items-center gap-1">
          <img src={ActiveIcon} alt="as" />
          <span>Active</span>
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <img src={InactiveIcon} alt="as" />
          <span>Inactive</span>
        </div>
      ),
  },
  {
    id: 'lastLogin',
    label: 'Login',
    customRender: (row) => {
      const date = moment(row.lastLogin);
      return (
        <div className="flex items-center gap-1">
          {date.isValid() ? date.format('MMM DD YYYY - hh:mm A') : '-'}
        </div>
      );
    },
  },
];

const statusMap: Record<number, MessageStatus> = {
  1: 'Active',
  2: 'Inactive',
  3: 'Scheduled',
};

const messageTypeMap: Record<string, MessageType> = {
  Maintenance: 'Maintenance',
  Announcement: 'Announcement',
  'Critical/Error': 'Critical/Error',
  Information: 'Information',
};

const messageTypeColorMap: Record<string, string> = {
  Maintenance: 'text-[var(--yellow)]',
  Information: 'text-[var(--yellow)]',
  Announcement: 'text-[var(--green)]',
  'Critical/Error': 'text-[var(--red)]',
};
 
export const EllipsisTooltip: React.FC<{ children: string }> = ({ children }) => {
  const pRef = useRef<HTMLParagraphElement>(null);
  const [showTooltip, setShowTooltip] = useState(false);

  const handleMouseEnter = () => {
    const el = pRef.current;
    if (el) {
      const isTruncated =
        el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
      setShowTooltip(isTruncated);
    }
  };

  return (
    <Tooltip
      title={children}
      open={showTooltip}
      disableHoverListener={!showTooltip}
      arrow
    >
      <p
        ref={pRef}
        style={{
          fontWeight: 400,
          fontSize: '14px',
          lineHeight: '1.5',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          maxWidth: '230px',
          display: 'block',
          cursor: showTooltip ? 'pointer' : 'default', // <-- Only pointer if truncated
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {children || '-'}
      </p>
    </Tooltip>
  );
};

const EllipsisTooltipMulti: React.FC<{ children: string }> = ({ children }) => {
  const pRef = useRef<HTMLParagraphElement>(null);
  const [showTooltip, setShowTooltip] = useState(false);

  const handleMouseEnter = () => {
    const el = pRef.current;
    if (el) {
      const isTruncated = el.scrollHeight > el.clientHeight;
      setShowTooltip(isTruncated);
    }
  };

  return (
    <Tooltip
      title={children}
      open={showTooltip}
      disableHoverListener={!showTooltip}
      arrow
    >
      <p
        ref={pRef}
        style={{
          color: '#222222',
          fontWeight: 400,
          fontSize: '14px',
          lineHeight: '1.5',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: '230px',
          cursor: showTooltip ? 'pointer' : 'default', // <-- Only pointer if truncated
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {children || '-'}
      </p>
    </Tooltip>
  );
};

export const systemMessagesColumnOptions: {
  id: keyof SystemMessage;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'title',
    label: 'Message Title',
    customRender: (row) => (
      <EllipsisTooltip>{row.title || '-'}</EllipsisTooltip>
    ),
  },
  {
    id: 'content',
    label: 'Message',
    customRender: (row) => {
      try {
        // Parse the JSON string
        const parsedData = JSON.parse(row.content);

        const plainTextContent = parsedData.content
          .replace(/&nbsp;/g, ' ') // Replace non-breaking spaces with regular spaces
          .replace(/<[^>]*>/g, '') // Remove HTML tags
          .trim(); // Trim leading and trailing spaces

        return (
          <EllipsisTooltipMulti>{plainTextContent || '-'}</EllipsisTooltipMulti>
        );
      } catch (error) {
        console.error('Error parsing content JSON:', error);
        return <p>-</p>; // Fallback if parsing fails
      }
    },
  },
  {
    id: 'messageType',
    label: 'Message Type',
    customRender: (row) => (
      <p className={messageTypeColorMap[row.messageType] || 'text-gray-500'}>
        {messageTypeMap[row.messageType] || '-'}
      </p>
    ),
  },
  {
    id: 'status',
    label: 'Status',
    customRender: (row) => (
      <div className="flex items-center gap-1">
        {[1, 2, 3].includes(row.status) && (
          <img
            src={
              row.status === 1
                ? ActiveIcon
                : row.status === 2
                  ? InactiveIcon
                  : ScheduleStatusIcon
            }
            alt={statusMap[row.status]}
          />
        )}
        <span>{statusMap[row.status] || '-'}</span>
      </div>
    ),
  },
  {
    id: 'createdBy',
    label: 'Created By',
    customRender: (row) => {
      const fullName =
        `${row.creatorFirstName || ''} ${row.creatorLastName || ''}`.trim();
      const email = row.creatorEmail || '';
      return (
        <p>
          {fullName || '-'} {email ? `(${email})` : ''}
        </p>
      ); // Display '-' if both names and email are empty
    },
  },
  {
    id: 'startTime',
    label: 'Start Date',
    customRender: (row) =>
      moment(row.startTime).isValid()
        ? moment(row.startTime).format('DD MMM YYYY') // Updated format
        : '-',
  },
  {
    id: 'expireTime',
    label: 'Expiry Date',
    customRender: (row) =>
      moment(row.expireTime).isValid()
        ? moment(row.expireTime).format('DD MMM YYYY') // Updated format
        : '-',
  },
];
