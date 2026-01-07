import { TableColumn } from '@/components/ui/admin-common-table/admin-common-table';
import { OnboardingSentToStaffItem } from './api/type';
import dayjs from 'dayjs';
import { getStatusStyle } from '@/utils/statusStyles';

export const OnboardingStaffColumn: TableColumn<OnboardingSentToStaffItem>[] = [
  {
    id: 'contractName' as keyof OnboardingSentToStaffItem,
    label: 'Contracts/Document',
    sortable: true,
    customRender: (row: OnboardingSentToStaffItem) => {
      return <span className="wrap-text">{row?.contractName}</span>;
    },
  },
  {
    id: 'type' as keyof OnboardingSentToStaffItem,
    label: 'Type',
    sortable: true,
    customRender: (row: OnboardingSentToStaffItem) => {
      return <span className="">{row?.type}</span>;
    },
  },
  {
    id: 'sentTo' as keyof OnboardingSentToStaffItem,
    label: 'Sent To',
    sortable: true,
    customRender: (row: OnboardingSentToStaffItem) => {
      return <span className="">{row?.sentTo}</span>;
    },
  },
  {
    id: 'sentDate' as keyof OnboardingSentToStaffItem,
    label: 'Sent On',
    sortable: true,
    customRender: (row: OnboardingSentToStaffItem) => {
      return (
        <span className="">
          {dayjs(row?.sentDate).format('ddd, DD MMM YYYY')}
        </span>
      );
    },
  },
  {
    id: 'status' as keyof OnboardingSentToStaffItem,
    label: 'Status',
    sortable: false,
    customRender: (row) => (
      <span style={getStatusStyle(row?.status.statusName)}>
        {row?.status.statusName}
      </span>
    ),
  },
  {
    id: 'dateActioned' as keyof OnboardingSentToStaffItem,
    label: 'Date Actioned',
    sortable: false,
    customRender: (row: OnboardingSentToStaffItem) => {
      return (
        <span className="text-sm text-gray-600">
          {dayjs(row?.actionDate).format('ddd, DD MMM YYYY')}
        </span>
      );
    },
  },
];

export const OnboardingStaffProfileColumn: TableColumn<OnboardingSentToStaffItem>[] =
  [
    {
      id: 'contractName' as keyof OnboardingSentToStaffItem,
      label: 'Name',
      sortable: true,
      customRender: (row: OnboardingSentToStaffItem) => {
        return <span className="wrap-text">{row?.contractName}</span>;
      },
    },
    {
      id: 'sentDate' as keyof OnboardingSentToStaffItem,
      label: 'Sent On',
      sortable: true,
      customRender: (row: OnboardingSentToStaffItem) => {
        return (
          <span className="">
            {dayjs(row?.sentDate).format('ddd, DD MMM YYYY')}
          </span>
        );
      },
    },
    {
      id: 'status' as keyof OnboardingSentToStaffItem,
      label: 'Status',
      sortable: false,
      customRender: (row) => (
        <span style={getStatusStyle(row?.status.statusName)}>
          {row?.status.statusName}
        </span>
      ),
    },
    {
      id: 'dateActioned' as keyof OnboardingSentToStaffItem,
      label: 'Date Actioned',
      sortable: false,
      customRender: (row: OnboardingSentToStaffItem) => {
        return (
          <span className="text-sm text-gray-600">
            {dayjs(row?.actionDate).format('ddd, DD MMM YYYY')}
          </span>
        );
      },
    },
  ];
