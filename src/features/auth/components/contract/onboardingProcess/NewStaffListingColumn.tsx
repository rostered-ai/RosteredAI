import React from 'react';
import EyeIcon from '../../../../../assets/contract/eye-icons.svg';
import { TableColumn } from '@/components/ui/admin-common-table/admin-common-table';
import { EmployeesData } from './api/type';

interface NewStaffData {
  id: number;
  staffName: string;
  joinDate: string;
  action?: string;
}

export const NewStaffListingColumn: TableColumn<EmployeesData>[] = [
  {
    id: 'firstName' as keyof EmployeesData,
    label: 'Staff Name',
    sortable: true,
    align: 'left',
    customRender: (row: EmployeesData) => {
      return (
        <span className="whitespace-nowrap">
          {row?.firstName} {row?.lastName}
        </span>
      );
    },
  },
  {
    id: 'emailAddress' as keyof EmployeesData,
    label: 'Email',
    sortable: true,
    align: 'left',
    customRender: (row: EmployeesData) => {
      return <span className="whitespace-nowrap">{row.emailAddress}</span>;
    },
  },
];
