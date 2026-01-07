import { useState } from 'react';

export function useTablePagination<T extends { [key: string]: any }>(
  idKey: keyof T,
  initialRowsPerPage = 10,
) {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage);
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof T>(idKey);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);

  const handlePageChange = (_: any, newPage: number) => {
    setPage(newPage);
    setSelectedRows([]);
  };
  const handleRowsPerPageChange = (newRowsPerPage: number) => {
    setRowsPerPage(newRowsPerPage);
    setPage(1);
  };
  const handleRequestSort = (property: keyof T) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  const handleSelectRow = (id: any) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id],
    );
  };
  const handleSelectAll = (data: T[], checked: boolean) => {
    setSelectedRows(checked ? data.map((row) => row[idKey]) : []);
  };

  return {
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    order,
    setOrder,
    orderBy,
    setOrderBy,
    selectedRows,
    setSelectedRows,
    handlePageChange,
    handleRowsPerPageChange,
    handleRequestSort,
    handleSelectRow,
    handleSelectAll,
  };
}
