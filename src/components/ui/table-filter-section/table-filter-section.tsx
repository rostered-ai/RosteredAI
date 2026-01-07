import CloseIcon from '@mui/icons-material/Close';
import { InputAdornment, Menu, MenuItem, TextField } from '@mui/material';
import debounce from 'lodash.debounce';
import React, { useState } from 'react';

import AlertDialog from '@/features/auth/components/admin-components/alertDialog';

import AddIcon from '../../../assets/AddIconWhite.svg';
import FilterCaret from '../../../assets/FilterCaret.svg';
import searchStaff from '../../../assets/SearchStaff.svg';

interface TableAction {
  text: string;
  action: (mode: string) => void;
  mode: string;
}
interface CustomFilter {
  text: string;
  action: (mode: string) => void;
  icon: string;
  // mode: string;
}
interface TableFilterProps {
  isFilter: boolean;
  customFilter?: CustomFilter;
  isBulkAction?: boolean;
  onSearchChange: (value: string) => void;
  actions?: TableAction[];
  filterComponent?: React.ReactNode;
  selectedRowsCount?: number;
  searchPlaceholderText?: string;
  addButtonText?: string;
  addButtonTextOnClick?: (event?: React.MouseEvent<HTMLElement>) => void;
  width?: number | string;
  bulkactionsWidth?: number | string;
  smallSearch?: boolean;
}
const TableFilterSection: React.FC<TableFilterProps> = ({
  isFilter,
  isBulkAction = true,
  smallSearch = false,
  onSearchChange,
  customFilter,
  actions,
  filterComponent,
  selectedRowsCount = 0,
  searchPlaceholderText = 'Search by keywords',
  addButtonText,
  addButtonTextOnClick,
  width,
  bulkactionsWidth,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [alertOpen, setAlertOpen] = useState(false);

  const debouncedSearch = debounce((value: string) => {
    onSearchChange(value);
  }, 500);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    debouncedSearch(event.target.value);
  };
  const [bulkMenuAnchor, setBulkMenuAnchor] = useState<null | HTMLElement>(
    null,
  );
  const [filterMenu, setFilterMenu] = useState<null | HTMLElement>(null);
  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setBulkMenuAnchor(event.currentTarget);
  };
  const handleFilterClose = () => {
    setFilterMenu(null);
  };
  const handleMenuClose = () => {
    setBulkMenuAnchor(null);
  };
  const handleFilterOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setFilterMenu(event.currentTarget);
  };
  const handleAlertClose = () => {
    setAlertOpen(false);
  };
  const handleActionClick = (action: TableAction) => {
    if (selectedRowsCount === 0) {
      setAlertOpen(true);
      handleMenuClose();
    } else {
      action.action(action.mode);
      handleMenuClose();
    }
  };

  return (
    <>
      <>
        <div className="table-filter-options">
          <div
            className={`form-group small-input filter-search ${!customFilter && !isFilter && !isBulkAction && addButtonText ? 'max-w-[535px]' : ''} ${smallSearch ? '!max-w-[380px]' : ''}`}
          >
            <TextField
              placeholder={searchPlaceholderText.trimEnd()}
              type="text"
              color="info"
              variant="outlined"
              onChange={handleSearchChange}
              value={searchTerm}
              // slotProps={{
              //   input: {
              //     endAdornment: (
              //       <InputAdornment
              //         position="end"
              //         className="!h-[18px] !w-[18px]"
              //       >
              //         <img alt="micro" src={searchStaff} />
              //       </InputAdornment>
              //     ),
              //   },
              // }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end" className="cursor-pointer">
                    {searchTerm ? (
                      <CloseIcon
                        sx={{ fontSize: 18, cursor: 'pointer' }}
                        onClick={() => {
                          setSearchTerm('');
                          debouncedSearch('');
                        }}
                      />
                    ) : (
                      <img alt="search" src={searchStaff} />
                    )}
                  </InputAdornment>
                ),
              }}
            />
          </div>
          {/* {smallSearch && <div></div>} */}
          {customFilter && (
            <button
              className="btn btn-outline-dark btn-medium filter-btn"
              id="basic-button"
              aria-haspopup="true"
              onClick={handleFilterOpen}
            >
              <img src={customFilter.icon} alt="" />
              <span className="hidden md:block">{customFilter.text}</span>
              <img
                className="hidden md:block"
                src={FilterCaret}
                alt="filter-caret"
              />
            </button>
          )}
          {addButtonText && (
            <>
              {isFilter && (
                <>
                  {filterMenu ? (
                    <button
                      className="btn btn-outline-primary btn-medium filter-btn"
                      id="basic-button"
                      aria-haspopup="true"
                      onClick={handleFilterOpen}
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
                      <span className="hidden md:block">Filter</span>
                      <img
                        className="hidden md:block"
                        src={FilterCaret}
                        alt="filter-caret"
                      />
                    </button>
                  ) : (
                    <button
                      className="btn btn-outline-dark btn-medium filter-btn"
                      id="basic-button"
                      aria-haspopup="true"
                      onClick={handleFilterOpen}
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
                      <span className="hidden md:block">Filter</span>
                      <img
                        className="hidden md:block"
                        src={FilterCaret}
                        alt="filter-caret"
                      />
                    </button>
                  )}
                  <Menu
                    anchorEl={filterMenu}
                    open={Boolean(filterMenu)}
                    onClose={handleFilterClose}
                    disableScrollLock={true}
                    // className='filter-popup'
                    // disablePortal
                    MenuListProps={{
                      'aria-labelledby': 'basic-button',
                    }}
                    sx={{
                      '& .MuiPaper-root': {
                        width: '450px',
                        borderRadius: '12px',
                        maxHeight: '400px',
                        overflowY: 'auto',
                        marginTop: 2,
                        boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.4)',
                      },
                    }}
                  >
                    {filterComponent}
                  </Menu>
                </>
              )}
              {isBulkAction && (
                <>
                  <button
                    className={`btn btn-medium filter-btn ${bulkMenuAnchor ? 'btn-outline-primary ' : 'btn-outline-dark'}`}
                    id="basic-button"
                    aria-haspopup="true"
                    onClick={handleMenuOpen}
                  >
                    <span>Bulk Actions</span>
                    <img src={FilterCaret} alt="filter-caret" />
                  </button>
                  <Menu
                    anchorEl={bulkMenuAnchor}
                    open={Boolean(bulkMenuAnchor)}
                    disableScrollLock={true}
                    onClose={handleMenuClose}
                    // className='filter-popup'
                    MenuListProps={{
                      'aria-labelledby': 'basic-button',
                    }}
                    sx={{
                      '& .MuiPaper-root': {
                        width: bulkactionsWidth || '170px',
                        maxHeight: '400px',
                        overflowY: 'auto',
                        borderRadius: '12px',
                        marginTop: 1,
                        boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.4)', // Soft shadow
                      },
                    }}
                  >
                    {actions?.map((item, index) => (
                      <MenuItem
                        key={index}
                        onClick={() => handleActionClick(item)}
                        sx={{
                          transition: '0.3s',
                          '&:hover': {
                            color: '#01ADEF',
                            backgroundColor: 'rgba(1, 173, 239, 0.1)',
                          },
                        }}
                      >
                        <span className="py-1">{item.text}</span>
                      </MenuItem>
                    ))}
                  </Menu>
                </>
              )}
            </>
          )}
          {!addButtonText && (
            <>
              {isFilter && (
                <>
                  {filterMenu ? (
                    <button
                      className="btn btn-outline-primary btn-medium !ml-4"
                      id="basic-button"
                      aria-haspopup="true"
                      onClick={handleFilterOpen}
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
                      <span className="hidden md:block">Filter</span>
                      <img
                        className="hidden md:block"
                        src={FilterCaret}
                        alt="filter-caret"
                      />
                    </button>
                  ) : (
                    <button
                      className="btn btn-outline-dark btn-medium !ml-4"
                      id="basic-button"
                      aria-haspopup="true"
                      onClick={handleFilterOpen}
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
                      <span className="hidden md:block">Filter</span>
                      <img
                        className="hidden md:block"
                        src={FilterCaret}
                        alt="filter-caret"
                      />
                    </button>
                  )}
                  <Menu
                    anchorEl={filterMenu}
                    open={Boolean(filterMenu)}
                    onClose={handleFilterClose}
                    disableScrollLock={true}
                    // disablePortal
                    MenuListProps={{
                      'aria-labelledby': 'basic-button',
                    }}
                    sx={{
                      '& .MuiPaper-root': {
                        width: width || '400px',
                        maxHeight: '400px',
                        overflowY: 'auto',
                        borderRadius: '12px',
                        marginTop: 2,
                        boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.4)', // Soft shadow
                      },
                    }}
                  >
                    {filterComponent}
                  </Menu>
                </>
              )}
              {isBulkAction && (
                <>
                  <button
                    className={`btn !ml-4 ${bulkMenuAnchor ? 'btn-outline-primary btn-medium' : 'btn-outline-dark btn-medium'}`}
                    id="basic-button"
                    aria-haspopup="true"
                    onClick={handleMenuOpen}
                  >
                    <span>Bulk Actions</span>
                    <img src={FilterCaret} alt="filter-caret" />
                  </button>
                  <Menu
                    anchorEl={bulkMenuAnchor}
                    open={Boolean(bulkMenuAnchor)}
                    onClose={handleMenuClose}
                    MenuListProps={{
                      'aria-labelledby': 'basic-button',
                    }}
                    sx={{
                      '& .MuiPaper-root': {
                        width: bulkactionsWidth || '170px',
                        borderRadius: '12px',
                        maxHeight: '400px',
                        overflowY: 'auto',

                        marginTop: 1,
                        boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.4)', // Soft shadow
                      },
                    }}
                  >
                    {actions?.map((item, index) => (
                      <MenuItem
                        key={index}
                        onClick={() => handleActionClick(item)}
                        sx={{
                          transition: '0.3s',
                          '&:hover': {
                            color: '#01ADEF',
                            backgroundColor: 'rgba(1, 173, 239, 0.1)',
                          },
                        }}
                      >
                        <span className="py-1">{item.text}</span>
                      </MenuItem>
                    ))}
                  </Menu>
                </>
              )}
            </>
          )}
          {addButtonText && (
            <button
              className="md:!hidden  btn btn-primary btn-medium table-filter-add-btn"
              onClick={addButtonTextOnClick}
            >
              {/* <img className="size-[18px]" src={AddIcon} alt="tools-icons" /> */}
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M6 6V0H8V6H14V8H8V14H6V8H0V6H6Z" />
              </svg>
              <span className="hidden md:block">{addButtonText}</span>
            </button>
          )}
        </div>
        {addButtonText && (
          <button
            className="!hidden md:!flex btn btn-primary btn-medium table-filter-add-btn"
            onClick={addButtonTextOnClick}
          >
            {/* <img className="size-[18px]" src={AddIcon} alt="tools-icons" /> */}
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M6 6V0H8V6H14V8H8V14H6V8H0V6H6Z" />
            </svg>
            <span className="">{addButtonText}</span>
          </button>
        )}
      </>
      <>
        <div className="flex gap-2 md:hidden justify-between w-full">
          <div className="form-group small-input  filter-search">
            <TextField
              placeholder={searchPlaceholderText}
              type="text"
              color="info"
              variant="outlined"
              onChange={handleSearchChange}
              value={searchTerm}
              // slotProps={{
              //   input: {
              //     endAdornment: (
              //       <InputAdornment
              //         position="end"
              //         className="!h-[18px] !w-[18px]"
              //       >
              //         <img alt="micro" src={searchStaff} />
              //       </InputAdornment>
              //     ),
              //   },
              // }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end" className="cursor-pointer">
                    {searchTerm ? (
                      <CloseIcon
                        sx={{ fontSize: 18, cursor: 'pointer' }}
                        onClick={() => {
                          setSearchTerm('');
                          debouncedSearch('');
                        }}
                      />
                    ) : (
                      <img alt="search" src={searchStaff} />
                    )}
                  </InputAdornment>
                ),
              }}
            />
          </div>
          {customFilter && (
            <button
              onClick={handleFilterOpen}
              className="px-4 py-2 border border-black rounded-lg"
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
              </svg>{' '}
            </button>
          )}
          {isFilter && (
            <>
              {filterMenu ? (
                <button
                  className="px-4 py-2 max-h-10 border border-primaryBlue rounded-lg"
                  id="basic-button"
                  aria-haspopup="true"
                  onClick={handleFilterOpen}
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
                </button>
              ) : (
                <button
                  className="px-4 py-2 max-h-10 border border-black rounded-lg"
                  id="basic-button"
                  aria-haspopup="true"
                  onClick={handleFilterOpen}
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
                </button>
              )}
              <Menu
                anchorEl={filterMenu}
                open={Boolean(filterMenu)}
                onClose={handleFilterClose}
                disableScrollLock={true}
                // className='filter-popup'
                // disablePortal
                MenuListProps={{
                  'aria-labelledby': 'basic-button',
                }}
                sx={{
                  '& .MuiPaper-root': {
                    width: '450px',
                    borderRadius: '12px',
                    maxHeight: '400px',
                    overflowY: 'auto',
                    marginTop: 2,
                    boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.4)',
                  },
                }}
              >
                {filterComponent}
              </Menu>
            </>
          )}
          {addButtonText && (
            <button
              onClick={addButtonTextOnClick}
              className="bg-primaryBlue px-5 text-white py-2 rounded-lg"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 14 14"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M6 6V0H8V6H14V8H8V14H6V8H0V6H6Z" />
              </svg>
            </button>
          )}
        </div>
        {/* {isBulkAction && (
          <>
            <button
              className={`fixed -bottom-72 z-20 btn self-end btn-primary max-w-32`}
              id="basic-button"
              aria-haspopup="true"
              onClick={handleMenuOpen}
            >
              <span>Bulk Actions</span>
            </button>
            <Menu
              anchorEl={bulkMenuAnchor}
              open={Boolean(bulkMenuAnchor)}
              disableScrollLock={true}
              onClose={handleMenuClose}
              // className='filter-popup'
              MenuListProps={{
                'aria-labelledby': 'basic-button',
              }}
              sx={{
                '& .MuiPaper-root': {
                  width: bulkactionsWidth || '170px',
                  maxHeight: '400px',
                  overflowY: 'auto',
                  borderRadius: '12px',
                  marginTop: 1,
                  boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.4)', // Soft shadow
                },
              }}
            >
              {actions?.map((item, index) => (
                <MenuItem
                  key={index}
                  onClick={() => handleActionClick(item)}
                  sx={{
                    transition: '0.3s',
                    '&:hover': {
                      color: '#01ADEF',
                      backgroundColor: 'rgba(1, 173, 239, 0.1)',
                    },
                  }}
                >
                  <span className="py-1">{item.text}</span>
                </MenuItem>
              ))}
            </Menu>
          </>
        )} */}
      </>
      <AlertDialog open={alertOpen} onClose={handleAlertClose} />
    </>
  );
};

export default TableFilterSection;
