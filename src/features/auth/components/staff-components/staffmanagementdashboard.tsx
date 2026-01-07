import { ArrowForward } from '@mui/icons-material';
import {
  Checkbox,
  InputAdornment,
  Menu,
  Pagination,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
} from '@mui/material';
import MenuItem from '@mui/material/MenuItem';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import EmptyData from '@/components/ui/empty-data/empty-data';
import { Spinner } from '@/components/ui/spinner';
import { getUserAI } from '@/lib/auth';
import { API_BASE_URL, getData, postData } from '@/services/apiservices';

import AddIcon from '../../../../assets/AddIconWhite.svg';
import FilterCaret from '../../../../assets/FilterCaret.svg';
import NextPageIcon from '../../../../assets/NextPageIcon.svg';
import PrevPageIcon from '../../../../assets/PrevPageIcon.svg';
import searchStaff from '../../../../assets/SearchStaff.svg';
import SelectColumns from '../../../../assets/SelectColumns.svg';
import SortIcon from '../../../../assets/sortIcon.svg';
import ToolsIcons from '../../../../assets/StaffToolsIcon.svg';

import FilterMenu from './stafffilter';

const columnOptions = [
  { id: 'firstName', label: 'First Name' },
  { id: 'lastName', label: 'Last Name' },
  { id: 'passCode', label: 'Passcode' },
  { id: 'payrollId', label: 'Payroll ID' },
  { id: 'areas', label: 'Area/Location' },
  { id: 'position', label: 'Position' },
  { id: 'tags', label: 'Tags' },
  { id: 'qualification', label: 'Qualifications' },
  { id: 'tblStaffPayRateId', label: 'Pay Rate' },
  { id: 'lastLogin', label: 'Last Login' },
];

export const StaffManagement = () => {
  const [staffData, setStaffData] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({});
  const [anchorElForBulkSelect, setAnchorElForBulkSelect] = useState(null);
  const [open, setOpen] = useState(false);
  const [openForBulkSelect, setOpenForBulkSelect] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState(
    columnOptions.map((col) => col.id),
  );
  const [loading, setLoading] = useState(false);
  const [filteredData, setFilteredData] = useState([]);
  const id = getUserAI();
  const [anchorElDisplay, setAnchorElDisplay] = useState<null | HTMLElement>(
    null,
  );
  const [allData, setAllData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState('asc'); // 'asc' or 'desc'
  const [orderBy, setOrderBy] = useState('name'); // Column to sort by

  const handleRequestSort = (property: any) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const navigate = useNavigate();
  const [page, setPage] = useState(1);

  const handlePageChange = (event: any, value: any) => {
    setPage(value);
  };

  const handleClick = (event: any) => {
    setAnchorEl(event.currentTarget);
    setOpen(!open);
    setAnchorElForBulkSelect(null);
    setOpenForBulkSelect(false);
  };

  const requestSearch = (searchedVal: string) => {
    if (searchedVal.length === 0) {
      setStaffData(allData);
    } else {
      const filteredRows = staffData.filter((row: any) => {
        console.log(row.payrollId, searchedVal);
        return (
          row?.firstName.toLowerCase().includes(searchedVal.toLowerCase()) ||
          row?.emailAddress
            ?.toLowerCase()
            .includes(searchedVal.toLowerCase()) ||
          row?.payrollId?.toLowerCase().includes(searchedVal.toLowerCase())
        );
      });
      setStaffData(filteredRows);
    }
  };

  const handleClickForBulkSelect = (event: any) => {
    event.preventDefault();
    setAnchorElForBulkSelect(event.currentTarget);
    setOpenForBulkSelect(!openForBulkSelect);
    setAnchorEl(null);
    setOpen(false);
  };

  const handleClose = () => {
    setOpen(false);
    setAnchorEl(null);
  };

  const handleCloseForBulkSelect = () => {
    setOpenForBulkSelect(false);
    setAnchorElForBulkSelect(null);
  };

  const handleSearchChange = (event: any) => {
    requestSearch(event.target.value);
    setSearchQuery(event.target.value);
  };
  const user = getUserAI();
  // useEffect(() => {
  //   setLoading(true);
  //   (async () => {
  //     try {
  //       const response: any = await getData(
  //         `${API_BASE_URL}/api/Staff?TenantId=${id?.tenantId}`,
  //       );
  //       setStaffData(response);
  //       setPage(1);
  //       setAllData(response);
  //       console.log(response);
  //       setLoading(false);
  //     } catch (er) {
  //       console.error(er);
  //       setLoading(false);
  //     }
  //   })();
  // }, []);

  // const handleColumnToggle = (columnId: any) => {
  //   console.log(columnId)
  //   setSelectedColumns((prev: any) =>
  //     prev.includes(columnId)
  //       ? prev.filter((col: any) => col !== columnId)
  //       : [...prev, columnId],
  //   );
  // };

  const handleColumnToggle = (columnId: any) => {
    // Prevent removing the last selected column
    if (selectedColumns.length === 1 && selectedColumns.includes(columnId)) {
      return;
    }

    setSelectedColumns((prev: any) =>
      prev.includes(columnId)
        ? prev.filter((col: any) => col !== columnId)
        : [...prev, columnId],
    );
  };

  const handleClickDisplay = (event: any) => {
    setAnchorElDisplay(event.currentTarget);
  };

  const handleCloseDisplay = () => {
    setAnchorElDisplay(null);
  };

  useEffect(() => {
    setLoading(true);

    (async () => {
      try {
        const staffData = {
          search: searchQuery,
          sortBy: 'CreatedDate',
          order: 'desc',
          status: null,
          page: page,
          pageSize: rowsPerPage,
          tenantID: user?.tenantId,
          locationFilter: '',
          awardTagsFilter: '',
          qualificationFilter: '',
          positionsFilter: '',
          areaFilter: '',
          permissionFilter: '',
          payGroupFilter: '',
          payrollIDFilter: '00000000-0000-0000-0000-000000000000',
        };
        const response: any = await postData('staff', `/api/Staff`, staffData);
        setStaffData(response.staffResponseListWithoutTotalCount);
        setFilteredData(response.staffResponseListWithoutTotalCount);
        setLoading(false);
      } catch (er) {
        setLoading(false);

        console.error(er);
      }
    })();
  }, [searchQuery]);

  useEffect(() => {
    let data = staffData;

    // if (searchQuery) {
    //   data = data.filter((row) =>
    //     Object.values(row).some((val) =>
    //       String(val).toLowerCase().includes(searchQuery.toLowerCase()),
    //     ),
    //   );
    // }

    if (Object.keys(selectedFilters).length > 0) {
      data = data.filter((row: any) =>
        Object.entries(selectedFilters).every(
          ([key, values]: any) =>
            values.length === 0 || values.includes(row[key]),
        ),
      );
    }

    data.sort((a: any, b: any) =>
      order === 'asc'
        ? a[orderBy]?.localeCompare?.(b[orderBy])
        : b[orderBy]?.localeCompare?.(a[orderBy]),
    );

    // setFilteredData(data);
  }, [searchQuery, selectedFilters, order, orderBy]);
  console.log(filteredData);
  return (
    <div>
      <div className="inner-page-title bg-light flex">
        <div className="page-title-text">
          <h3>Staff Management</h3>
        </div>
        <div className="page-title-buttons flex">
          <button className="btn btn-dark btn-small">
            <img
              src={ToolsIcons}
              style={{ marginRight: '5px' }}
              alt="tools-icon"
            />
            <span>Tools</span>
          </button>
          <button
            className="btn btn-primary btn-small"
            onClick={() => navigate('/app/add-new-staff')}
          >
            <img src={AddIcon} alt="tools-icons" />
            Add Staff
          </button>
        </div>
      </div>

      <div className="inner-page-container">
        <div className="staff-filters table-filters flex justify-between">
          <div className="flex flex-wrap">
            <div className="form-group small-input">
              <TextField
                placeholder="Search by employee name. email, or payroll ID"
                type="text"
                color="info"
                value={searchQuery}
                onChange={handleSearchChange}
                variant="outlined"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <img alt="micro" src={searchStaff} />
                    </InputAdornment>
                  ),
                }}
              />
            </div>

            <button
              className="btn btn-outline-dark"
              id="basic-button"
              aria-haspopup="true"
              onClick={handleClick}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
              >
                <path
                  d="M3.75 5.25C3.75 4.62868 4.25368 4.125 4.875 4.125C5.49632 4.125 6 4.62868 6 5.25C6 5.87132 5.49632 6.375 4.875 6.375C4.25368 6.375 3.75 5.87132 3.75 5.25ZM4.875 2.625C3.42525 2.625 2.25 3.80025 2.25 5.25C2.25 6.69975 3.42525 7.875 4.875 7.875C6.32475 7.875 7.5 6.69975 7.5 5.25C7.5 3.80025 6.32475 2.625 4.875 2.625ZM9 6H15V4.5H9V6ZM12 12.75C12 12.1287 12.5037 11.625 13.125 11.625C13.7463 11.625 14.25 12.1287 14.25 12.75C14.25 13.3713 13.7463 13.875 13.125 13.875C12.5037 13.875 12 13.3713 12 12.75ZM13.125 10.125C11.6753 10.125 10.5 11.3003 10.5 12.75C10.5 14.1997 11.6753 15.375 13.125 15.375C14.5747 15.375 15.75 14.1997 15.75 12.75C15.75 11.3003 14.5747 10.125 13.125 10.125ZM3 12V13.5H9V12H3Z"
                  fill="currentColor"
                />
              </svg>
              <span>Filter</span>
              <img src={FilterCaret} alt="filter-caret" />
            </button>
            <Menu
              className="staff-filter mt-2"
              id="basic-menu"
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              MenuListProps={{
                'aria-labelledby': 'basic-button',
              }}
            >
              <FilterMenu
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
                staffData={staffData}
              />

              <button
                onClick={() => setSelectedFilters({})}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#01ADEF',
                  cursor: 'pointer',
                  fontFamily: 'DM Sans',
                  fontSize: '14px',
                }}
              >
                Reset Filter
              </button>
            </Menu>

            <button
              className="btn btn-outline-dark"
              id="basic-button"
              aria-haspopup="true"
              onClick={handleClickForBulkSelect}
            >
              <span>Bulk Actions</span>
              <img src={FilterCaret} alt="filter-caret" />
            </button>
            <Menu
              className="staff-bulk-filter"
              id="bulk-select"
              anchorEl={anchorElForBulkSelect}
              open={openForBulkSelect}
              // onChange={()=>}
              onClose={handleCloseForBulkSelect}
              MenuListProps={{
                'aria-labelledby': 'basic-button',
              }}
              sx={{
                width: '60%',
                padding: '0px',
                marginTop: '8px',
              }}
            >
              <MenuItem>Add Locations</MenuItem>
              <MenuItem>Add Positions</MenuItem>
              <MenuItem>Add Pay Group</MenuItem>
            </Menu>
          </div>
          <button
            className="btn btn-outline-dark display-table-grid-btn"
            id="basic-button"
            aria-haspopup="true"
            onClick={handleClickDisplay}
          >
            <img alt="filter-menu" src={SelectColumns} />
            <span>Select Display Columns</span>
            <img src={FilterCaret} alt="filter-caret" />
          </button>
          <Menu
            id="bulk-select"
            MenuListProps={{
              'aria-labelledby': 'basic-button',
            }}
            PaperProps={{
              sx: {
                borderRadius: '15px',
                marginTop: '10px',
                padding: '0px',
              },
            }}
            anchorEl={anchorElDisplay}
            open={Boolean(anchorElDisplay)}
            onClose={handleCloseDisplay}
            sx={{
              padding: '0px',
              '& .MuiPaper-root': {
                width: anchorElDisplay
                  ? `${anchorElDisplay.offsetWidth}px`
                  : 'auto',
                minWidth: anchorElDisplay
                  ? `${anchorElDisplay.offsetWidth}px`
                  : 'auto',
              },
            }}
          >
            {columnOptions.map(({ id, label }) => (
              <MenuItem
                sx={{ padding: '5px 10px', width: '100%' }}
                key={id}
                onClick={() => handleColumnToggle(id)}
              >
                <Checkbox checked={selectedColumns.includes(id)} /> {label}
              </MenuItem>
            ))}
          </Menu>
        </div>
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <Table>
                <TableHead>
                  <TableRow>
                    {columnOptions
                      .filter((col) => selectedColumns.includes(col.id))
                      .map(({ id, label }) => (
                        <TableCell key={id}>
                          <TableSortLabel
                            active={orderBy === id}
                            // direction={order}
                            onClick={() => handleRequestSort(id)}
                            // onClick={() => setOrderBy(id)}
                            sx={{
                              color: orderBy === id ? '#007BFF' : 'inherit',
                            }}
                            IconComponent={() => (
                              <img
                                src={SortIcon}
                                alt="sort-icon"
                                style={{
                                  filter:
                                    orderBy === id
                                      ? order === 'asc'
                                        ? 'invert(35%) sepia(83%) saturate(516%) hue-rotate(195deg) brightness(90%) contrast(96%)'
                                        : 'invert(55%) sepia(34%) saturate(540%) hue-rotate(195deg) brightness(90%) contrast(96%)'
                                      : 'none',
                                }}
                              />
                            )}
                          >
                            {label}
                          </TableSortLabel>
                        </TableCell>
                      ))}
                  </TableRow>
                </TableHead>
                {filteredData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={selectedColumns.length}>
                      <EmptyData />
                    </TableCell>
                  </TableRow>
                ) : (
                  <TableBody>
                    {filteredData.map((row: any, index: any) => (
                      <TableRow key={index}>
                        {selectedColumns.map((colId) => (
                          <TableCell key={colId}>
                            {colId === 'areas'
                              ? row?.areas
                                  ?.split(',')
                                  .map((value: any, index: any) => (
                                    <div key={index}>
                                      <div
                                        style={{
                                          flex: '1 1 0',
                                          height: 18,
                                          justifyContent: 'flex-start',
                                          alignItems: 'center',
                                          gap: 1,
                                          display: 'flex',
                                        }}
                                      >
                                        <div
                                          style={{
                                            color: '#8E8EFF',
                                            fontSize: 14,
                                            fontFamily: 'DM Sans',
                                            fontWeight: '400',
                                            wordWrap: 'break-word',
                                          }}
                                        >
                                          Location A
                                        </div>
                                        <ArrowForward
                                          sx={{ fontSize: '8px' }}
                                        />
                                        <div
                                          style={{
                                            color: '#8E8EFF',
                                            fontSize: 14,
                                            fontFamily: 'DM Sans',
                                            fontWeight: '400',
                                            wordWrap: 'break-word',
                                          }}
                                        >
                                          {value}
                                        </div>
                                      </div>
                                    </div>
                                  ))
                              : row[colId]}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                )}
              </Table>
            </div>
            {filteredData.length !== 0 && (
              <Stack
                spacing={2}
                sx={{ mt: 2 }}
                direction="row"
                justifyContent="center"
              >
                <button
                  onClick={() => setPage(1)}
                  style={{ cursor: 'pointer' }}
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
                  count={Math.ceil(filteredData.length / rowsPerPage)}
                  page={page}
                  onChange={handlePageChange}
                  variant="text"
                  color="standard"
                  shape="rounded"
                />
                <button
                  onClick={() => setPage(filteredData.length - 1)}
                  style={{ cursor: 'pointer' }}
                >
                  <img src={NextPageIcon} alt="next-icon" />
                </button>
              </Stack>
            )}
          </>
        )}
      </div>
    </div>
  );
};
