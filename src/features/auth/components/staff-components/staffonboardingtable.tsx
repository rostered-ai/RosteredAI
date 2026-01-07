import {
  FormControl,
  MenuItem,
  Pagination,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
  SelectChangeEvent, // Import SelectChangeEvent type
} from '@mui/material';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { Spinner } from '@/components/ui/spinner';
import { getData } from '@/services/apiservices';

import deleteIcon from '../../../../assets/deleteIcon.svg';
import FilterCaret from '../../../../assets/FilterCaret.svg';
import SortIcon from '../../../../assets/sortIcon.svg';

import { useAPITrigger } from './reuseablestores';

interface Filters {
  status: string;
  area: string;
  payrollStatus: string;
}

export const AddStaffOnboardTable = () => {
  const [historyData, setHistoryData] = useState<any[]>([]); // Add typing for historyData and filteredData
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { reRenderTable, changeValue } = useAPITrigger();
  const [order, setOrder] = useState('asc');
  const array = ['Select Area', 'Select Status', 'Payroll Status'];
  const [orderBy, setOrderBy] = useState('name');
  const [filters, setFilters] = useState<Filters>({
    status: '',
    area: '',
    payrollStatus: '',
  });
  const [rowsPerPage] = useState(4);

  useEffect(() => {
    setLoading(true);
    (async () => {
      try {
        const response: any = await getData(
          'staff',
          `/staff-onboarding-history`,
        );
        console.log(response, 'rESPONSE');
        setHistoryData(response);
        setFilteredData(response);
        setPage(1);
        setLoading(false);
      } catch (err) {
        console.log(err);
        setLoading(false);
      }
    })();
  }, [reRenderTable]);

  const [page, setPage] = useState(0);

  const handlePageChange = (event: any, value: number) => {
    setPage(value);
  };

  useEffect(() => {
    let filtered = historyData;
    for (const key of Object.keys(filters)) {
      if (filters[key as keyof Filters]) {
        filtered = filtered.filter(
          (row) => row[key] === filters[key as keyof Filters],
        );
      }
    }
    setFilteredData(filtered);
  }, [filters, historyData]);

  const handleRequestSort = (property: string) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // Updated function to use SelectChangeEvent
  const handleFilterChange = (event: SelectChangeEvent<any>) => {
    setFilters((prev) => ({
      ...prev,
      [event.target.name as keyof Filters]: event.target.value as string,
    }));
  };

  const sortedRows = filteredData.sort((a: any, b: any) => {
    if (orderBy === 'name') {
      return order === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    } else {
      return order === 'asc'
        ? (a[orderBy] || '').localeCompare(b[orderBy] || '')
        : (b[orderBy] || '').localeCompare(a[orderBy] || '');
    }
  });

  const handleDeleteHistory = (iD: any) => {
    (async () => {
      try {
        const response: any = await getData(
          'staff',
          `/delete-staff-onboarding-history?StaffID=${iD}`,
        );
        console.log(response);
        toast.success('Staff Onboarding History Deleted Successfully.');
        changeValue((prev: any) => prev + 1);
      } catch (err) {
        console.log(err);
      }
    })();
  };

  // Check if previous/next buttons should be disabled
  const totalPages = Math.ceil(sortedRows.length / rowsPerPage);
  const isFirstPage = page === 1;
  const isLastPage = page === totalPages;

  return loading ? (
    <div className="flex h-full items-center justify-center">
      <Spinner />
    </div>
  ) : (
    <>
      <div className="table-selections flex flex-wrap">
        {Object.keys(filters).map((filterKey: any, index: any) => (
          <div key={index} className="form-group btn-filter-container">
            <FormControl key={filterKey}>
              <Select
                name={filterKey}
                value={filters[filterKey as keyof Filters]}
                onChange={handleFilterChange}
                displayEmpty
                className="select-button"
                IconComponent={(props) => (
                  <button {...props} onClick={(e) => e.stopPropagation()}>
                    <img
                      src={FilterCaret}
                      alt="dropdown"
                      style={{ cursor: 'pointer' }}
                    />
                  </button>
                )}
              >
                <MenuItem value="">{array[index]}</MenuItem>

                {[...new Set(historyData.map((row) => row[filterKey]))]
                  .filter(Boolean)
                  .map((value) => (
                    <MenuItem key={value} value={value}>
                      {value}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
          </div>
        ))}
      </div>

      <div className="table-responsive">
        <Table aria-label="staff table">
          <TableHead style={{ backgroundColor: '#FAFAFA' }}>
            <TableRow>
              {[
                'name',
                'status',
                'completedAt',
                'sentAt',
                'area',
                'locations',
                'payrollStatus',
                'action',
              ].map((col) => (
                <TableCell
                  key={col}
                  sx={{
                    fontFamily: 'DM Sans',
                    fontWeight: 600,
                    textAlign: col === 'action' ? 'right' : '',
                  }}
                >
                  <TableSortLabel
                    active={orderBy === col}
                    // direction={orderBy === col ? order : 'asc'}
                    onClick={() => handleRequestSort(col)}
                    IconComponent={() => <img src={SortIcon} alt="sort-icon" />}
                  >
                    {col.charAt(0).toUpperCase() + col.slice(1)}
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedRows
              .slice((page - 1) * rowsPerPage, page * rowsPerPage)
              .map((value: any, index) => (
                <TableRow key={index} sx={{ height: '50px' }}>
                  <TableCell>{value.name.substring(0, 50)}</TableCell>
                  <TableCell>{value.status}</TableCell>
                  <TableCell>{value.completedAt}</TableCell>
                  <TableCell>{value.sentAt}</TableCell>
                  <TableCell>{value.area}</TableCell>
                  <TableCell>{value.locations}</TableCell>
                  <TableCell>{value.payrollStatus}</TableCell>
                  <TableCell
                    sx={{
                      textAlign: 'right',
                    }}
                  >
                    <button
                      onClick={() => handleDeleteHistory(value.staffId)}
                      className="btn btn-small btn-outline-danger copy-btn"
                    >
                      <img src={deleteIcon} alt="delete-history" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>
      <div className="pagination-container">
        <div className="pagination-links">
          <button
            onClick={() => setPage(1)}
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
            count={Math.ceil(sortedRows.length / rowsPerPage)}
            page={page}
            onChange={handlePageChange}
            variant="text"
            color="standard"
            shape="rounded"
          />
          <button
            onClick={() => setPage(totalPages)}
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
    </>
  );
};
