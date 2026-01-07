import { useEffect, useState } from 'react';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

import { AuditLogPanelProps } from '../../../types';
import { newPostData, postData } from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';
import { VersionHistoryColumns } from '../../../versionHistory/VersionHistoryColumns';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';

function AuditLogPanel({ menuState, selectedRows }: AuditLogPanelProps) {
  const id = getUserAI();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<keyof VersionHistoryData>('time');
  const [versionHistoryRaw, setVersionHistoryRaw] = useState<any[]>([]);
  const [versionHistoryData, setVersionHistoryData] = useState<
    VersionHistoryData[]
  >([]);

  useEffect(() => {
    handleFetchDataForHistory();
  }, [order, orderBy]);

  useEffect(() => {
    setVersionHistoryData(
      versionHistoryRaw?.map((item, idx) => {
        // ✅ Parse JSON safely before returning the object
        const oldValues = item.oldValues ? JSON.parse(item.oldValues) : {};
        const newValues = item.newValues ? JSON.parse(item.newValues) : {};

        return {
          id: idx + 1,
          actions: item.actionType || '',
          user: item.changedByFirstName
            ? `${item.changedByFirstName} ${item.changedByLastName}`
            : 'N/A',
          time: item.changeDate
            ? dayjs(item.changeDate).format('h:mm A, DD MMMM YYYY')
            : '',
          changes: (
            <div className="w-full max-w-[700px]">
              <div className="text-sm leading-tight space-y-1">
                {Object.keys(newValues).length > 0 ? (
                  Object.keys(newValues).map((key) => (
                    <div
                      key={key}
                      className="grid grid-cols-3 gap-4 border-b border-gray-100 pb-1"
                    >
                      {/* Field Name */}
                      <div
                        className="text-gray-600"
                        style={{
                          color: '#1B2128',
                          fontWeight: 500,
                          border: '1px solid #F5F5F5',
                          backgroundColor: '#F5F5F5',
                          padding: '4px 10px',
                          alignContent: 'center',
                        }}
                      >
                        {key}
                      </div>

                      {/* Old Value */}
                      <div
                        className="text-gray-400 whitespace-normal break-words"
                        style={{ color: '#1B212899', fontWeight: 400 }}
                      >
                        {oldValues[key] !== undefined && oldValues[key] !== null
                          ? oldValues[key].toString()
                          : 'blank'}
                      </div>

                      {/* New Value */}
                      <div className="text-gray-800 whitespace-normal break-words">
                        {newValues[key] !== undefined && newValues[key] !== null
                          ? newValues[key].toString()
                          : 'N/A'}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-gray-500 italic">
                    No changes recorded
                  </div>
                )}
              </div>
            </div>
          ),
        };
      }),
    );
  }, [versionHistoryRaw]);

  const handleFetchDataForHistory = async () => {
    const data = {
      contractId: selectedRows.id, //'7822c923-2968-4306-9115-5cc8e8eca909',
      tenantId: id?.tenantId,
      page: 1,
      pageSize: 10,
      sortBy: orderBy,
      order: order,
    };
    try {
      const responseData: any = await newPostData(
        'staff',
        `/api/Contract/get-contract-audit-history-by-contract-id`,
        data,
      );

      setVersionHistoryRaw(
        responseData?.data?.data?.contractVersionAuditLogs || [],
      );
    } catch (error) {
      handleError(error);
    }
  };

  const handleError = (err: any) => {
    let errorMessage = 'Error fetching version history. Please try again.';

    if (err?.response?.data?.message) {
      errorMessage = err.response.data.message;
    } else if (err?.message) {
      errorMessage = err.message;
    } else if (typeof err === 'string') {
      errorMessage = err;
    } else if (err?.response?.data?.error) {
      errorMessage = err.response.data.error;
    }

    toast.error(errorMessage);
  };

  const handleCloseDrawer = () => {
    menuState.resetDocument();
  };

  return (
    <PrimaryOffCanvas
      title="Audit History"
      width="2xl"
      side="right"
      open={menuState.document.auditLog}
      onClose={handleCloseDrawer}
      actions={[]}
    >
      <CommonTable
        columns={VersionHistoryColumns}
        data={versionHistoryData}
        idKey="id"
        page={page}
        rowsPerPage={rowsPerPage}
        totalRows={versionHistoryData.length}
        order={order}
        orderBy={orderBy}
        onPageChange={(event, newPage) => setPage(newPage)}
        onRowsPerPageChange={(newRowsPerPage) => setRowsPerPage(newRowsPerPage)}
        onRequestSort={(property: keyof VersionHistoryData) => {
          const isAsc = orderBy === property && order === 'asc';
          setOrder(isAsc ? 'desc' : 'asc');
          setOrderBy(property);
        }}
      />
    </PrimaryOffCanvas>
  );
}

export default AuditLogPanel;
