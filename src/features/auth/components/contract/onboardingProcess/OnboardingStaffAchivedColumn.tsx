import { TableColumn } from '@/components/ui/admin-common-table/admin-common-table';
import { OnboardingSentToStaffItem } from './api/type';
import dayjs from 'dayjs';

export const OnboardingStaffAchivedColumn: TableColumn<OnboardingSentToStaffItem>[] =
  [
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
