import React, { useEffect, useState } from 'react';
import { Pagination } from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { Spinner } from '@/components/ui/spinner';

import { useEmployeeAuditHistory } from '../api/employee-audit-history';
import { getUserAI } from '@/lib/auth';

export const AddStaffAuditHistory = () => {
  const [allHistoryData, setAllHistoryData] = useState([]);
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const user = getUserAI();
  const listaudithistory = useEmployeeAuditHistory({
    mutationConfig: {
      onSuccess: (data) => {
        setAllHistoryData(data?.empAuditHistorys);
        setTotalRecords(data?.totalRecords);
      },
      onError: () => {
        setAllHistoryData([]);
        setTotalRecords(0);
      },
    },
  });

  const handleFirstPage = () => {
    if (page > 1) {
      setPage(1);
    }
  };

  const handleLastPage = () => {
    const totalPages = Math.ceil(totalRecords / rowsPerPage);
    if (page < totalPages) {
      setPage(totalPages);
    }
  };

  useEffect(() => {
    listaudithistory.mutate({
      data: {
        staffID: user?.staffId, // Replace with dynamic value if necessary
        page: page,
        pageSize: rowsPerPage,
      },
    });
  }, [page, rowsPerPage]);

  const handlePageChange = (event: any, value: number) => {
    setPage(value);
  };

  // Check if previous/next buttons should be disabled
  const totalPages = Math.ceil(totalRecords / rowsPerPage);
  const isFirstPage = page === 1;
  const isLastPage = page === totalPages;

  return (
    <React.Fragment>
      <div className="table-responsive">
        <Table
          style={{ minWidth: 960 }}
          size="small"
          aria-label="audit history table"
        >
          <TableHead>
            <TableRow>
              <TableCell>Action</TableCell>
              <TableCell>User</TableCell>
              <TableCell>Time</TableCell>
              <TableCell>Changes</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {listaudithistory.isPending ? (
              <TableRow>
                <TableCell colSpan={4}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Spinner />
                  </div>
                </TableCell>
              </TableRow>
            ) : allHistoryData.length > 0 ? (
              allHistoryData.map((record: any, index: number) => {
                let parsedNewValues: any = {};
                let parsedOldValues: any = {};

                try {
                  // Parse newValues and oldValues if they are valid JSON
                  parsedNewValues = record?.newValues
                    ? JSON.parse(record?.newValues)
                    : {};
                  parsedOldValues = record?.oldValues
                    ? JSON.parse(record?.oldValues)
                    : {};
                } catch (error) {
                  console.error('Error parsing JSON:', error);
                }

                return (
                  <TableRow key={index} sx={{ height: '50px' }}>
                    {/* Action Type */}
                    <TableCell>{record.actionType}</TableCell>

                    {/* Changed By */}
                    <TableCell>{record.changedBy}</TableCell>

                    {/* Change Date */}
                    <TableCell>
                      {new Date(record.changeDate).toLocaleString()}
                    </TableCell>

                    {/* Changes */}
                    <TableCell>
                      {Object.keys(parsedNewValues).length > 0 ? (
                        Object.entries(parsedNewValues as any).map(
                          ([key, newValue]: [string, any]) => {
                            const oldValue = parsedOldValues[key] || 'Blank';
                            return (
                              <div
                                className="flex employee-audit-history-changes"
                                key={key}
                              >
                                <span className="bg-[] break-words employee-audit-change">
                                  <span
                                    style={{
                                      width: '100%',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      display: 'block',
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    {key}
                                  </span>
                                </span>
                                <span className="break-words employee-audit-change-type">
                                  {oldValue}
                                </span>
                                <span className="break-words">{newValue}</span>
                              </div>
                            );
                          },
                        )
                      ) : (
                        <div>No changes available</div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No Records Found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="pagination-container">
        <div className="pagination-links-container">
          <div className="pagination-links">
            <button
              onClick={handleFirstPage}
              className={`first-page-btn ${isFirstPage ? 'disabled' : ''}`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M11.727 12L12.667 11.06L9.61366 8L12.667 4.94L11.727 4L7.72699 8L11.727 12Z"></path>
                <path d="M7.33344 12L8.27344 11.06L5.2201 8L8.27344 4.94L7.33344 4L3.33344 8L7.33344 12Z"></path>
              </svg>
            </button>
            <Pagination
              count={Math.ceil(totalRecords / rowsPerPage)}
              page={page}
              onChange={handlePageChange}
              variant="text"
              color="primary"
              shape="rounded"
            />
            <button
              onClick={handleLastPage}
              className={`last-page-btn ${isLastPage ? 'disabled' : ''}`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M4.27301 4L3.33301 4.94L6.38634 8L3.33301 11.06L4.27301 12L8.27301 8L4.27301 4Z"></path>
                <path d="M8.66656 4L7.72656 4.94L10.7799 8L7.72656 11.06L8.66656 12L12.6666 8L8.66656 4Z"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};
