import { useEffect, useState } from 'react';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { ContractColumnOptions } from './TableColumn/ContractColumn';
import { DocumentColumnOptions } from './TableColumn/DocumentColumn';
import { getStaffAI } from '@/lib/auth';
import { UserAI } from '@/types/api';
import { Contract } from '../type';

interface ContracDocsDashboardProps {
  user: UserAI | null;
  contractData: Contract[];
  isLoading: boolean;
  contractTotalCount?: number;
  contractPage?: number;
  contractRowsPerPage?: number;
  onRowsPerPageChangeContract?: (newRowsPerPage: number) => void;
  onPageChangeContract?: (page: number) => void;
  documentData: any[];
  documentTotalCount?: number;
  documentPage?: number;
  documentRowsPerPage?: number;
  onRowsPerPageChangeDocument?: (newRowsPerPage: number) => void;
  onPageChangeDocument?: (page: number) => void;
}

interface DocumentRow {
  id: number;
  name: string;
  received: string;
  status: string;
  signed: string;
  action: string;
}

const ContracDocsDashboard = ({
  user,
  contractData,
  isLoading,
  contractTotalCount,
  contractPage,
  contractRowsPerPage,
  onRowsPerPageChangeContract,
  onPageChangeContract,
  documentData,
  documentTotalCount,
  documentPage,
  documentRowsPerPage,
  onRowsPerPageChangeDocument,
  onPageChangeDocument,
}: ContracDocsDashboardProps) => {
  const staff = getStaffAI();
  const [role, setRole] = useState<string>('');

  useEffect(() => {
    setRole(staff?.defaultRole || '');
  }, [staff]);

  const getColumns = (isEmployee: boolean, columns: any[]) =>
    isEmployee ? columns : columns.filter((c) => c.id !== 'action');

  const handlePageChange =
    (callback?: (page: number) => void) => (_: unknown, page: number) =>
      callback?.(page);

  const handleRowsChange =
    (callback?: (rows: number) => void) => (rows: number) =>
      callback?.(rows);

  /** -----------------------------
   *  RENDER HELPERS
   * ----------------------------- */
  const renderContracts = () => (
    <div className="inner-form-section">
      <h5 className="inner-form-title">Contracts</h5>
      <div className="form-group contracts-documents">
        <CommonTable<Contract>
          isLoader={isLoading}
          columns={getColumns(role === 'Employee', ContractColumnOptions)}
          data={contractData}
          idKey="contractId"
          page={contractPage || 0}
          rowsPerPage={contractRowsPerPage || 10}
          totalRows={contractTotalCount || 0}
          order="asc"
          orderBy="templateName"
          onPageChange={handlePageChange(onPageChangeContract)}
          onRowsPerPageChange={handleRowsChange(onRowsPerPageChangeContract)}
          onRequestSort={() => {}}
        />
      </div>
    </div>
  );

  const renderDocuments = () => (
    <div className="inner-form-section">
      <h5 className="inner-form-title">Documents</h5>
      <div className="form-group contracts-documents">
        <CommonTable<DocumentRow>
          isLoader={isLoading}
          columns={getColumns(role === 'Employee', DocumentColumnOptions)}
          data={documentData}
          idKey="id"
          page={documentPage || 0}
          rowsPerPage={documentRowsPerPage || 10}
          totalRows={documentTotalCount || 0}
          order="asc"
          orderBy="id"
          onPageChange={handlePageChange(onPageChangeDocument)}
          onRowsPerPageChange={handleRowsChange(onRowsPerPageChangeDocument)}
          onRequestSort={() => {}}
        />
      </div>
    </div>
  );

  return (
    <div className="form-container">
      {renderContracts()}
      {renderDocuments()}
    </div>
  );
};

export default ContracDocsDashboard;
