import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import dayjs from 'dayjs';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { VersionHistoryColumns } from './VersionHistoryColumns';
import { postData } from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';
import { toast } from 'react-toastify';

interface ContractCommunicationHistory {
  id: string;
  contractCommunicationId: string;
  contractId: string;
  statusId: string;
  updatedContractURL: string;
  updatedContractContent: string;
  comment: string;
  actionDate: string;
  performedByUserId: number;
  createdBy: string;
  createdOn: string;
}

interface VersionHistoryData {
  id: number;
  actions: string;
  user: string;
  time: string;
  changes: JSX.Element;
}

export const VersionHistoryDashboard = () => {
  const id = getUserAI();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<keyof VersionHistoryData>('time');
  const [versionHistoryRaw, setVersionHistoryRaw] = useState<
    ContractCommunicationHistory[]
  >([]);
  const [versionHistoryData, setVersionHistoryData] = useState<
    VersionHistoryData[]
  >([]);

  useEffect(() => {
    handleFetchDataForHistory();
  }, [order, orderBy]);

  useEffect(() => {
    setVersionHistoryData(
      versionHistoryRaw.map((item, idx) => ({
        id: idx + 1,
        actions: item.actionDate
          ? dayjs(item.actionDate).format('h:mm A, DD MMM YYYY')
          : '',
        user: item.createdBy,
        time: item.createdOn
          ? dayjs(item.createdOn).format('h:mm A, DD MMMM YYYY')
          : '',
        changes: (
          <div className="w-full max-w-[700px]">
            <div className="text-sm leading-tight space-y-1">
              <div className="grid grid-cols-3 gap-4">
                <div
                  className="text-gray-600"
                  style={{
                    color: '#1B2128',
                    fontWeight: 400,
                    border: '1px solid #F5F5F5',
                    backgroundColor: '#F5F5F5',
                    padding: '4px 10px',
                    alignContent: 'center',
                  }}
                >
                  Contract ID
                </div>
                <div
                  className="text-gray-400 whitespace-normal break-words"
                  style={{ color: '#1B212899', fontWeight: 400 }}
                >
                  {item.contractId || 'blank'}
                </div>
                <div className="text-gray-800 whitespace-normal break-words">
                  {item.contractId || 'N/A'}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div
                  className="text-gray-600"
                  style={{
                    color: '#1B2128',
                    fontWeight: 400,
                    border: '1px solid #F5F5F5',
                    backgroundColor: '#F5F5F5',
                    padding: '4px 10px',
                    alignContent: 'center',
                  }}
                >
                  Status ID
                </div>
                <div
                  className="text-gray-400 whitespace-normal break-words"
                  style={{ color: '#1B212899', fontWeight: 400 }}
                >
                  {item.statusId || 'blank'}
                </div>
                <div className="text-gray-800 whitespace-normal break-words">
                  {item.statusId || 'N/A'}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div
                  className="text-gray-600"
                  style={{
                    color: '#1B2128',
                    fontWeight: 400,
                    border: '1px solid #F5F5F5',
                    backgroundColor: '#F5F5F5',
                    padding: '4px 10px',
                    alignContent: 'center',
                  }}
                >
                  Contract URL
                </div>
                <div
                  className="text-gray-400 whitespace-normal break-words"
                  style={{ color: '#1B212899', fontWeight: 400 }}
                >
                  {item.updatedContractURL ? 'Updated' : 'blank'}
                </div>
                <div className="text-gray-800 whitespace-normal break-words">
                  {item.updatedContractURL ? (
                    <a
                      href={item.updatedContractURL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      View Contract
                    </a>
                  ) : (
                    'N/A'
                  )}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div
                  className="text-gray-600"
                  style={{
                    color: '#1B2128',
                    fontWeight: 400,
                    border: '1px solid #F5F5F5',
                    backgroundColor: '#F5F5F5',
                    padding: '4px 10px',
                    alignContent: 'center',
                  }}
                >
                  Content
                </div>
                <div
                  className="text-gray-400 whitespace-normal break-words"
                  style={{ color: '#1B212899', fontWeight: 400 }}
                >
                  {item.updatedContractContent || 'blank'}
                </div>
                <div className="text-gray-800 whitespace-normal break-words">
                  {item.updatedContractContent || 'N/A'}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div
                  className="text-gray-600"
                  style={{
                    color: '#1B2128',
                    fontWeight: 400,
                    border: '1px solid #F5F5F5',
                    backgroundColor: '#F5F5F5',
                    padding: '4px 10px',
                    alignContent: 'center',
                  }}
                >
                  Comment
                </div>
                <div
                  className="text-gray-400 whitespace-normal break-words"
                  style={{ color: '#1B212899', fontWeight: 400 }}
                >
                  {item.comment || 'blank'}
                </div>
                <div className="text-gray-800 whitespace-normal break-words">
                  {item.comment || 'N/A'}
                </div>
              </div>
            </div>
          </div>
        ),
      })),
    );
  }, [versionHistoryRaw]);

  const handleFetchDataForHistory = async () => {
    const data = {
      search: '',
      sortBy: orderBy,
      order: order,
      status: null,
      page: 1,
      pageSize: 10,
      tenantId: id?.tenantId,
    };
    try {
      const responseData = await postData<{
        contractCommunicationHistorys: ContractCommunicationHistory[];
      }>('staff', `/api/Contract/get-contract-communication-history`, data);
      setVersionHistoryRaw(responseData.contractCommunicationHistorys);
      console.log('Version history data:', responseData);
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

  return (
    <>
      <div className="inner-page-container">
        <div className="staff-header-breadcrumb">
          <ul className="breadcrumb">
            <li>
              <NavLink to={'/app/location-area'}>HR</NavLink>
            </li>
            <li className="selected">
              <NavLink to={'/app/document-list'}>Documents</NavLink>
            </li>
            <li className="selected">Version History</li>
          </ul>
        </div>
        <div style={{ fontWeight: '600', fontSize: '30px', color: '#222222' }}>
          <h1>Version History</h1>
        </div>
      </div>
      <div style={{ borderTop: '1px solid #eee' }}></div>
      <div className="inner-page-container">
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
          onRowsPerPageChange={(newRowsPerPage) =>
            setRowsPerPage(newRowsPerPage)
          }
          onRequestSort={(property: keyof VersionHistoryData) => {
            const isAsc = orderBy === property && order === 'asc';
            setOrder(isAsc ? 'desc' : 'asc');
            setOrderBy(property);
          }}
        />
      </div>
    </>
  );
};
