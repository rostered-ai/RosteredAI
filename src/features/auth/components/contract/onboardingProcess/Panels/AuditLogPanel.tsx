/* eslint-disable */
import { useEffect, useState } from 'react';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

import { AuditLogColumn } from '../ColumnListing/AuditLogColumn';
import { AuditLogData, AuditLogPanelProps } from '../../types';
import { postData } from '@/services/apiservices';

function AuditLogPanel({ menuState, selectedRows }: AuditLogPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<keyof AuditLogData>('id');
  const [auditLogData, setAuditLogData] = useState<AuditLogData[]>([]);
  console.log('selectedRows', selectedRows);
  useEffect(() => {
    fetchData();
  }, [orderBy, order]);

  const fetchData = async () => {
    setIsLoading(true);
    const responseData = await postData<{ auditLogs: AuditLogData[] }>(
      'staff',
      `api/Contract/get-contract-audit-log`,
      {
        contractId: selectedRows?.contractID ? selectedRows.contractID : '',
        userId: selectedRows?.sentToID ? selectedRows.sentToID : '',
        sortBy: orderBy,
        order: order,
      },
    );
    setAuditLogData(responseData.auditLogs);
    setIsLoading(false);
  };

  const handleCloseDrawer = () => {
    menuState.resetDocument();
  };

  return (
    <PrimaryOffCanvas
      title={`Audit History for ${selectedRows?.contractName}`}
      subTitle={`Employee : ${selectedRows?.sentTo}`}
      width="717px"
      side="right"
      open={menuState.document.auditLog}
      onClose={handleCloseDrawer}
      actions={[]}
    >
      <CommonTable
        isLoader={isLoading}
        columns={AuditLogColumn}
        data={auditLogData}
        idKey="id"
        page={page}
        rowsPerPage={rowsPerPage}
        totalRows={auditLogData.length}
        order={order}
        orderBy={orderBy}
        onPageChange={(event, newPage) => setPage(newPage)}
        onRowsPerPageChange={(newRowsPerPage) => setRowsPerPage(newRowsPerPage)}
        onRequestSort={(property: keyof AuditLogData) => {
          const isAsc = orderBy === property && order === 'asc';
          setOrder(isAsc ? 'desc' : 'asc');
          setOrderBy(property);
        }}
      />
    </PrimaryOffCanvas>
  );
}

export default AuditLogPanel;
