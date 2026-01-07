import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { postData } from '@/services/apiservices';
import { getStaffAI } from '@/lib/auth';
import { useContractIdStore } from '../zustandState';
import { getStatusStyle } from '@/utils/statusStyles';

const ActionButton = ({
  id,
  label,
  status,
  slug,
  row,
}: {
  id: string;
  label: string;
  status: string;
  slug: string;
  row: any;
}) => {
  const navigate = useNavigate();
  const staff = getStaffAI();
  const { setPdfUrl, clearPdfUrl, setDataContract } = useContractIdStore();
  const handleClickOnView = async () => {
    if (status === 'Signed' || status === 'Completed' || status === null) {
      try {
        const response: any = await postData(
          'staff',
          '/api/Contract/get-docuseal-submission',
          { contractID: id, userID: staff?.id },
        );
        setDataContract?.(row);
        if (typeof setPdfUrl === 'function') {
          setPdfUrl(response?.documents[0]?.url);
          navigate(`/staff/profiles/contract/${response.submitters[0].slug}`);
        }
      } catch (err) {
        console.error('Error fetching contract slug:', err);
      }
    } else {
      setDataContract?.(row);
      if (typeof clearPdfUrl === 'function') {
        clearPdfUrl();
      }
      navigate(`/staff/profiles/contract/${slug}`);
    }
  };

  return (
    <button
      style={{
        backgroundColor: '#E6F7FD',
        color: '#01ADEF',
        border: 'none',
        borderRadius: 10,
        padding: '12px 15px',
        cursor: 'pointer',
        fontWeight: 500,
        fontSize: 14,
      }}
      onClick={() => handleClickOnView()}
    >
      {label}
    </button>
  );
};

export const DocumentColumnOptions: {
  id: any;
  label: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  customRender?: (row: any) => JSX.Element | string;
}[] = [
  {
    id: 'name',
    label: 'Contract Name',
    customRender: (row) => {
      return <span className="wrap-text">{row?.templateName || '-'}</span>;
    },
  },
  {
    id: 'received',
    label: 'Received',
    customRender: (row: any) =>
      dayjs(row.dateSent).format('ddd, DD MMM') || '-',
  },
  {
    id: 'status',
    label: 'Status',
    customRender: (row) => (
      <span style={getStatusStyle(row?.status)}>{row?.status}</span>
    ),
  },
  {
    id: 'signed',
    label: 'Signed',
    customRender: (row: any) => {
      return dayjs(row?.signDate).isValid()
        ? dayjs(row?.signDate).format('ddd, DD MMM')
        : '-';
    },
  },
  {
    id: 'action',
    label: 'Action',
    align: 'right',
    customRender: (row: any) => (
      <ActionButton
        id={row.contractId}
        label="View"
        status={row.status}
        slug={row.slug}
        row={row}
      />
    ),
  },
];
