import {
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
  Pagination,
  Menu,
  MenuItem,
  Select,
  FormControl,
  SelectChangeEvent,
  LinearProgress,
  TableContainer,
} from '@mui/material';
import { ChangeEvent, useState } from 'react';

import ActionActiveIcon from '../../../assets/ActionBlue.svg';
import ActionIcon from '../../../assets/ActionIcon.svg';
import DropdownIcon from '../../../assets/FilterCaret.svg';
import NextPageIcon from '../../../assets/NextPageIcon1.svg';
import PrevPageIcon from '../../../assets/PrevPageIcon.svg';
import EmptyData from '../empty-data/empty-data';
import SortIcon from '../Icon/SortIcon';
import { getButtonClass } from '@/utils/ui-utils';
import InfoTooltip from '../tooltip/tooltip';
import SwitchConcent from '@/components/ui/switch/switch';

export interface TableColumn<T> {
  id: keyof T;
  label: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  customRender?: (row: T) => JSX.Element | string;
}

export interface TableAction<T> {
  icon?: string;
  text: string | ((row: T, mode: string) => string);
  varient?: string;
  action: (row: T, mode: string) => void;
  mode: string;
  disable?: boolean | ((row: T) => boolean);
  hide?: boolean | ((row: T) => boolean);
  require?: 'isManage' | 'isView' | 'isDelete';
  render?: (row: T) => JSX.Element;
}
interface BulkAction {
  text: string;
  action: (mode: string) => void;
  mode: string;
}
interface CommonTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  idKey: keyof T;
  onSelectRow?: (id: string) => void;
  selectedRows?: string[];
  onSelectAll?: (event: ChangeEvent<HTMLInputElement>) => void;
  page: number;
  rowsPerPage: number;
  totalRows: number;
  onPageChange?: (event: ChangeEvent<unknown>, page: number) => void;
  onRowsPerPageChange?: (rowsPerPage: number) => void;
  actions?: TableAction<T>[];
  extraActions?: TableAction<T>[];
  viewDialog?: (row: T, mode: string) => void;
  order?: 'asc' | 'desc';
  orderBy?: keyof T;
  onRequestSort?: (property: keyof T) => void;
  buttonText?: string;
  handleAdd?: () => void;
  viewRequestButton?: boolean;
  viewHandler?: (row: T, tabIndex: number) => void;
  handleToggle?: (rowId: string, e: any) => void;
  className?: string;
  actionTooltip?: boolean;
  paginationAlign?: string;
  isBulkAction?: boolean;
  bulkAction?: BulkAction[];
  isLoader?: boolean;
  toggleSwitch?: boolean;
  hidePagination?: boolean;
  isStickyHeader?: boolean;
  stickyMaxHeight?: number;
}

const stickyLeftStyle = (left: number, zIndex = 3) => ({
  position: 'sticky',
  left,
  zIndex,
  boxShadow: 'inset -1px 0 0 #E6E8F0',
});

const stickyRightStyle = {
  position: 'sticky',
  right: 0,
  zIndex: 3,
  paddingRight: '20px !important',
};

const CommonTable = <T extends Record<string, any>>({
  columns,
  data,
  onSelectRow,
  idKey,
  selectedRows,
  onSelectAll,
  page,
  rowsPerPage,
  totalRows,
  onPageChange,
  onRowsPerPageChange,
  actions,
  extraActions,
  viewDialog,
  buttonText,
  handleAdd,
  order,
  orderBy,
  onRequestSort,
  viewHandler,
  actionTooltip = false,
  isBulkAction = false,
  bulkAction,
  paginationAlign = 'center',
  isLoader = false,
  toggleSwitch = false,
  hidePagination = false,
  isStickyHeader = false,
  stickyMaxHeight = 400,
  handleToggle,
}: CommonTableProps<T>) => {
  const hasCheckbox = Boolean(onSelectRow && selectedRows);

  const [actionMenuAnchor, setActionMenuAnchor] = useState<{
    [key: string]: HTMLElement | null;
  }>({});
  const [bulkMenuAnchor, setBulkMenuAnchor] = useState<null | HTMLElement>(
    null,
  );
  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    rowId: string,
  ) => {
    setActionMenuAnchor((prevState) => ({
      ...prevState,
      [rowId]: event.currentTarget,
    }));
  };

  const handleMenuClose = () => {
    setActionMenuAnchor({});
  };

  const totalPages = Math.ceil(totalRows / rowsPerPage);
  const handleFirstPage = () => {
    if (onPageChange && page > 1) {
      onPageChange(null as any, 1);
    }
  };

  const handleLastPage = () => {
    if (onPageChange && page < totalPages) {
      onPageChange(null as any, totalPages);
    }
  };

  const handleRowsPerPageChange = (event: SelectChangeEvent<unknown>) => {
    const newRowsPerPage = Number(event.target.value);
    if (onRowsPerPageChange) {
      onRowsPerPageChange(newRowsPerPage);
    }
  };

  const isFirstPage = page === 1;
  const isLastPage = page === totalPages;
  const alignmentClasses: Record<string, string> = {
    right: 'justify-end',
    center: 'justify-center',
    left: 'justify-start',
  };
  const handleBulkMenuClose = () => {
    setBulkMenuAnchor(null);
  };
  const handleBulkMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setBulkMenuAnchor(event.currentTarget);
  };
  const handleBulkActionClick = (action: BulkAction) => {
    action.action(action.mode);
    handleBulkMenuClose();
  };
  const MobileCard = ({ row, index }: { row: T; index: number }) => {
    const rowId = row[idKey];
    const firstColumn = columns[0];
    const remainingColumns = columns.slice(1);
    const [mobileMenuAnchor, setMobileMenuAnchor] =
      useState<HTMLElement | null>(null);

    const handleMobileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
      event.stopPropagation();
      event.preventDefault();

      const scrollY = window.scrollY;

      setMobileMenuAnchor(event.currentTarget);

      setTimeout(() => {
        window.scrollTo(0, scrollY);
      }, 0);
    };

    const handleMobileMenuClose = () => {
      setMobileMenuAnchor(null);
    };

    return (
      <div className="bg-white border border-gray-200 rounded-lg p-3 mb-4 shadow-sm relative">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            {onSelectRow && selectedRows && (
              <div className="min-h-4 min-w-4">
                <Checkbox
                  color="primary"
                  sx={{ padding: '0px' }}
                  checked={selectedRows.includes(rowId)}
                  onChange={() => onSelectRow(rowId)}
                  icon={
                    <img
                      src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                      alt="unchecked"
                      style={{ width: 16, height: 16 }}
                    />
                  }
                  checkedIcon={
                    <img
                      src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                      alt="checked"
                      style={{ width: 16, height: 16 }}
                    />
                  }
                />
              </div>
            )}
            <div className="text-sm font-semibold text-[#22222]">
              {viewDialog && firstColumn.id === 'firstName' ? (
                <div
                  onClick={() => viewDialog(row, 'view')}
                  style={{ cursor: 'pointer' }}
                  className="text-blue-600 hover:text-blue-800"
                >
                  {firstColumn.customRender
                    ? firstColumn.customRender(row)
                    : String(row[firstColumn.id])}
                </div>
              ) : (
                <div>
                  {firstColumn.customRender
                    ? firstColumn.customRender(row)
                    : String(row[firstColumn.id])}
                </div>
              )}
            </div>
          </div>
          <div>
            {/* Actions - Right aligned */}

            {actions && (
              <div className="flex items-center gap-2 relative">
                {viewHandler ? (
                  <div className="btn btn-light btn-medium flex !min-w-[80px] flex-nowrap overflow-hidden whitespace-nowrap !px-2 xl:gap-1">
                    <button
                      className=" flex-1 pl-1"
                      onClick={() => viewHandler(row, 0)}
                    >
                      View
                    </button>
                    <button
                      className="h-full pr-1 hover:bg-[#C4EEFD]"
                      onClick={handleMobileMenuOpen}
                      aria-label="Open menu"
                    >
                      <img src={DropdownIcon} alt="Open menu" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center w-full justify-end gap-2">
                    {extraActions &&
                      extraActions.map((i, idx) => {
                        if (i.render) {
                          return <div key={idx}>{i.render(row)}</div>;
                        }
                        return (
                          <button
                            key={idx}
                            className={`btn ${getButtonClass(i.varient)} btn-small !px-[4px] !py-[16px]`}
                            onClick={() => i.action(row, i.mode)}
                          >
                            {i.icon && (
                              <img
                                className="size-3.5"
                                src={i?.icon}
                                alt="as"
                              />
                            )}
                          </button>
                        );
                      })}
                    <button onClick={handleMobileMenuOpen} className="relative">
                      {mobileMenuAnchor ? (
                        <img
                          className="max-h-[34px]"
                          src={ActionActiveIcon}
                          alt=""
                        />
                      ) : (
                        <img className="max-h-[34px]" src={ActionIcon} alt="" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
            {extraActions && !actions && (
              <div className="flex items-center w-full justify-end gap-2">
                {extraActions.map((i, idx) => (
                  <button
                    key={idx}
                    className={`btn ${getButtonClass(i.varient)} btn-small !px-[4px] !py-[16px]`}
                    onClick={() => i.action(row, i.mode)}
                    disabled={
                      typeof i.disable === 'function'
                        ? i.disable(row)
                        : i.disable
                    }
                  >
                    {i.icon && (
                      <img className="size-3.5" src={i?.icon} alt="as" />
                    )}
                    {/* {i?.text} */}
                  </button>
                ))}
              </div>
            )}
            {toggleSwitch && handleToggle && (
              <SwitchConcent
                className="input-switch"
                checked={row.status || row.isActive}
                onChange={(e) => handleToggle(rowId, e)}
              />
            )}
          </div>
        </div>

        {/* Remaining columns with labels */}
        <div className="space-y-2">
          {remainingColumns.map((column) => (
            <div key={String(column.id)} className="flex items-start gap-2">
              <span className="text-sm font-medium text-gray-600 min-w-[140px]">
                {column.label}:
              </span>
              <span className="text-sm text-gray-900 flex-1">
                {column.customRender
                  ? column.customRender(row)
                  : String(row[column.id])}
              </span>
            </div>
          ))}
        </div>

        {/* Action Menu for Mobile - Fixed positioning */}
        {actions && (
          <Menu
            anchorEl={mobileMenuAnchor}
            open={Boolean(mobileMenuAnchor)}
            onClose={handleMobileMenuClose}
            MenuListProps={{
              'aria-labelledby': 'basic-button',
            }}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            sx={{
              '& .MuiMenu-list': {
                minWidth: viewHandler ? '160px !important' : '130px !important',
              },
              '& .MuiPaper-root': {
                borderRadius: '8px',
                boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.15)',
                marginTop: '8px',
                marginBottom: '8px',
                width: 'auto',
                maxHeight: '300px', // Prevent menu from being too tall
                position: 'fixed', // Use fixed positioning
              },
              // Remove absolute positioning that causes scroll issues
              position: 'fixed',
              zIndex: 1300,
            }}
            disableScrollLock={false} // Let MUI handle scroll locking
            onScroll={(e) => e.preventDefault()} // Prevent scroll propagation
          >
            {actions.map((item, index) => {
              const isHidden =
                typeof item.hide === 'function'
                  ? item.hide(row)
                  : item.hide === true;

              return (
                <MenuItem
                  key={index}
                  disabled={
                    typeof item.disable === 'function'
                      ? item.disable(row)
                      : item.disable
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    item.action(row, item.mode);
                    handleMobileMenuClose();
                  }}
                  sx={{
                    padding: '8px 16px',
                    display: isHidden ? 'none' : '',

                    fontSize: '14px',
                    minHeight: 'auto',
                    '&:hover': {
                      color: '#01ADEF',
                      backgroundColor: 'rgba(1, 173, 239, 0.1)',
                    },
                    '&.Mui-disabled': {
                      opacity: 0.5,
                    },
                  }}
                >
                  <div className="flex items-center gap-3 py-1">
                    {item.icon && (
                      <img src={item.icon} alt="icon" className="w-4 h-4" />
                    )}
                    <span className="whitespace-nowrap">
                      {' '}
                      {typeof item.text === 'function'
                        ? item.text(row, item.mode)
                        : item.text}
                    </span>
                  </div>
                </MenuItem>
              );
            })}
          </Menu>
        )}
      </div>
    );
  };

  return (
    <>
      <div className="hidden md:block table-responsive">
        <TableContainer
          sx={{
            borderRadius: '12px',
            border: '1px solid #E6E8F0',
            ...(isStickyHeader && {
              maxHeight: stickyMaxHeight,
            }),
          }}
        >
          <Table stickyHeader={isStickyHeader}>
            <TableHead>
              <TableRow>
                {/* Select All Checkbox */}
                {onSelectAll && selectedRows && (
                  <TableCell padding="checkbox" sx={stickyLeftStyle(0, 4)}>
                    <Checkbox
                      color="primary"
                      checked={selectedRows?.length === data?.length}
                      sx={{
                        '& .MuiSvgIcon-root': {
                          display: 'none',
                        },
                        '&::after': {
                          content: '""',
                          display: 'block',
                          width: '20px',
                          height: '20px',
                          borderRadius: '4px',
                        },
                      }}
                      icon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                          alt="unchecked"
                          style={{ width: 20, height: 20 }}
                        />
                      }
                      checkedIcon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                          alt="checked"
                          style={{ width: 20, height: 20 }}
                        />
                      }
                      onChange={onSelectAll}
                    />
                  </TableCell>
                )}
                {columns.map(({ id, label, sortable, align }, index) => {
                  const isSticky =
                    (!hasCheckbox && index === 0) || (hasCheckbox && index < 1);
                  return (
                    <TableCell
                      key={id as string}
                      align={align || 'left'}
                      style={{
                        whiteSpace: 'nowrap',
                        color: '#222222',
                      }}
                      sx={
                        isSticky
                          ? stickyLeftStyle(hasCheckbox ? 60 : 0, 3)
                          : undefined
                      }
                    >
                      {sortable ? (
                        <div
                          className={`flex items-center gap-2 ${alignmentClasses[align || 'left']}`}
                        >
                          <span>{label}</span>
                          {orderBy && onRequestSort && (
                            <TableSortLabel
                              active={orderBy === id}
                              onClick={() => onRequestSort(id)}
                              sx={{
                                '& .MuiTableSortLabel-icon': {
                                  color:
                                    orderBy === id
                                      ? '#01adef !important'
                                      : 'rgba(0, 0, 0, 0.54)',
                                },
                                minWidth: '20px',
                                width: '20px',
                                height: '20px',
                              }}
                              IconComponent={() => (
                                <SortIcon
                                  order={order}
                                  orderBy={orderBy}
                                  id={id}
                                />
                              )}
                            ></TableSortLabel>
                          )}
                        </div>
                      ) : (
                        label
                      )}
                    </TableCell>
                  );
                })}
                {/* Actions Column */}
                {(actions || extraActions) && (
                  <TableCell align="right" sx={stickyRightStyle}>
                    Actions
                  </TableCell>
                )}
                {''}
              </TableRow>
              {isLoader && (
                <TableRow>
                  <TableCell
                    colSpan={100}
                    style={{
                      padding: 0,
                      border: 'none',
                    }}
                  >
                    <LinearProgress
                      sx={{
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: '#01ADEF',
                        },
                        height: '5px',
                        borderColor: '#E6F7FD',
                        backgroundColor: '#E6F7FD',
                      }}
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableHead>

            <TableBody>
              {data?.map((row: any, index: number) => {
                const rowId = row[idKey];
                return (
                  <TableRow
                    key={rowId}
                    sx={{
                      '& td': { verticalAlign: 'middle', color: '#222222' },
                    }}
                  >
                    {/* Row Checkbox */}
                    {onSelectRow && selectedRows && (
                      <TableCell padding="checkbox" sx={stickyLeftStyle(0, 2)}>
                        <div
                          style={{
                            flex: '1 1 0',
                            height: 18,
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: 1,
                            display: 'flex',
                          }}
                        >
                          <Checkbox
                            color="primary"
                            checked={selectedRows.includes(rowId)}
                            onChange={() => onSelectRow(rowId)}
                            icon={
                              <img
                                src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                                alt="unchecked"
                                style={{ width: 20, height: 20 }}
                              />
                            }
                            checkedIcon={
                              <img
                                src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                                alt="checked"
                                style={{ width: 20, height: 20 }}
                              />
                            }
                          />
                        </div>
                      </TableCell>
                    )}

                    {columns?.map(
                      ({ id, customRender, align, verticalAlign }, index) => {
                        const isSticky =
                          (!hasCheckbox && index === 0) ||
                          (hasCheckbox && index < 1);

                        return (
                          <TableCell
                            key={id as string}
                            align={align || 'left'}
                            style={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              verticalAlign: verticalAlign || 'middle',
                            }}
                            sx={
                              isSticky
                                ? stickyLeftStyle(hasCheckbox ? 60 : 0, 2)
                                : undefined
                            }
                          >
                            {viewDialog && id === 'firstName' ? (
                              <div
                                onClick={() => viewDialog(row, 'view')}
                                style={{ cursor: 'pointer' }}
                              >
                                {customRender
                                  ? customRender(row)
                                  : String(row[id])}
                              </div>
                            ) : (
                              <div>
                                {customRender
                                  ? customRender(row)
                                  : String(row[id])}
                              </div>
                            )}
                          </TableCell>
                        );
                      },
                    )}

                    {/* Actions */}
                    {actions && (
                      <TableCell align="right" sx={stickyRightStyle}>
                        {viewHandler ? (
                          <>
                            <div className="btn btn-light btn-medium flex !min-w-[142px] flex-nowrap overflow-hidden whitespace-nowrap !px-0 xl:gap-1">
                              <button
                                className="3xl:pl-4 flex-1 lg:pl-2"
                                onClick={() => viewHandler(row, 0)}
                              >
                                View Request
                              </button>
                              <button
                                className="3xl:pr-4 h-full pr-2 hover:bg-[#C4EEFD]"
                                onClick={(event) =>
                                  handleMenuOpen(event, rowId)
                                }
                                aria-label="Open menu"
                              >
                                <img src={DropdownIcon} alt="Open menu" />
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="flex items-center w-full justify-end gap-2">
                            {extraActions &&
                              extraActions.map((i, idx) => (
                                <button
                                  key={idx}
                                  className={`btn ${getButtonClass(i.varient)} btn-small !h-[34px]`}
                                  onClick={() => i.action(row, i.mode)}
                                  disabled={
                                    typeof i.disable === 'function'
                                      ? i.disable(row)
                                      : i.disable
                                  }
                                >
                                  {i.icon && <img src={i?.icon} alt="as" />}
                                  {typeof i.text === 'function'
                                    ? i.text(row, i.mode)
                                    : i.text}
                                </button>
                              ))}
                            {index === 0 && actionTooltip && (
                              <InfoTooltip
                                title="Action Required"
                                color="#FFB200"
                              />
                            )}
                            {toggleSwitch && handleToggle && (
                              <SwitchConcent
                                className="input-switch"
                                checked={row.status || row.isActive}
                                onChange={(e) => handleToggle(rowId, e)}
                              />
                            )}
                            <button
                              onClick={(event) => handleMenuOpen(event, rowId)}
                              className="!min-h-[34px] !min-w-[34px]"
                            >
                              {actionMenuAnchor[rowId] ? (
                                <img
                                  className="max-h-[34px]"
                                  src={ActionActiveIcon}
                                  alt=""
                                />
                              ) : (
                                <img
                                  className="max-h-[34px]"
                                  src={ActionIcon}
                                  alt=""
                                />
                              )}
                            </button>
                          </div>
                        )}
                        <Menu
                          anchorEl={actionMenuAnchor[rowId]}
                          open={Boolean(actionMenuAnchor[rowId])}
                          onClose={handleMenuClose}
                          MenuListProps={{
                            'aria-labelledby': 'basic-button',
                          }}
                          anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right',
                          }}
                          transformOrigin={{
                            vertical: 'top',
                            horizontal: 'right',
                          }}
                          sx={{
                            '& .MuiMenu-list': {
                              minWidth: viewHandler
                                ? '160px !important'
                                : '130px !important',
                            },
                            '& .MuiPaper-root': {
                              paddingRight: '2px',
                              borderRadius: '12px',
                              boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
                            },
                          }}
                        >
                          {actions.map((item, index) => {
                            const isHidden =
                              typeof item.hide === 'function'
                                ? item.hide(row)
                                : item.hide;
                            return (
                              <MenuItem
                                key={index}
                                disabled={
                                  typeof item.disable === 'function'
                                    ? item.disable(row)
                                    : item.disable
                                }
                                onClick={() => {
                                  item.action(row, item.mode);
                                  handleMenuClose();
                                }}
                                sx={{
                                  textAlign: 'center',
                                  transition: '0.3s',
                                  display: isHidden ? 'none' : '',
                                  '&:hover': {
                                    color: '#01ADEF',
                                    backgroundColor: 'rgba(1, 173, 239, 0.1)',
                                  },
                                }}
                              >
                                <div className="flex items-center gap-2 py-1.5">
                                  {item.icon && (
                                    <img
                                      src={item.icon}
                                      alt="icon"
                                      className=""
                                    />
                                  )}
                                  <span>
                                    {' '}
                                    {typeof item.text === 'function'
                                      ? item.text(row, item.mode)
                                      : item.text}
                                  </span>
                                </div>
                              </MenuItem>
                            );
                          })}
                        </Menu>
                      </TableCell>
                    )}

                    {extraActions && !actions && (
                      <TableCell align="right" sx={stickyRightStyle}>
                        <div className="flex items-center w-full justify-end gap-2">
                          {extraActions.map((i, idx) => (
                            <button
                              key={idx}
                              className={`btn ${getButtonClass(i.varient)} btn-small  ${i.icon ? '!px-[6px]' : '!px-[10px]'}  !py-[16px]`}
                              onClick={() => i.action(row, i.mode)}
                              disabled={
                                typeof i.disable === 'function'
                                  ? i.disable(row)
                                  : i.disable
                              }
                            >
                              {i.icon && (
                                <img
                                  className="size-3.5"
                                  src={i?.icon}
                                  alt="as"
                                />
                              )}
                              {typeof i.text === 'function'
                                ? i.text(row, i.mode)
                                : i.text}
                            </button>
                          ))}
                          {''}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
              {data?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={columns.length + 1} align="center">
                    <EmptyData buttonText={buttonText} handleAdd={handleAdd} />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </div>

      <div className="block md:hidden">
        {isLoader && (
          <LinearProgress
            sx={{
              '& .MuiLinearProgress-bar': {
                backgroundColor: '#01ADEF',
              },
              height: '5px',
              borderColor: '#E6F7FD',
              backgroundColor: '#E6F7FD',
            }}
          />
        )}
        {isBulkAction && selectedRows && (
          <>
            {selectedRows?.length > 0 && (
              <button
                onClick={handleBulkMenuOpen}
                className="btn  btn-primary btn-medium !fixed bottom-6 z-20"
              >
                Bulk Action
              </button>
            )}

            <Menu
              anchorEl={bulkMenuAnchor}
              open={Boolean(bulkMenuAnchor)}
              disableScrollLock={true}
              onClose={handleBulkMenuClose}
              // className='filter-popup'
              MenuListProps={{
                'aria-labelledby': 'basic-button',
              }}
              anchorOrigin={{
                vertical: 'top',
                horizontal: 'center',
              }}
              transformOrigin={{
                vertical: 'bottom',
                horizontal: 'center',
              }}
              sx={{
                '& .MuiPaper-root': {
                  width: '170px',
                  maxHeight: '400px',
                  overflowY: 'auto',
                  borderRadius: '12px',
                  boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.4)', // Soft shadow
                },
              }}
            >
              {bulkAction?.map((item, index) => (
                <MenuItem
                  key={index}
                  onClick={() => handleBulkActionClick(item)}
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
        {data?.length === 0 ? (
          <div className="text-center py-8">
            <EmptyData buttonText={buttonText} handleAdd={handleAdd} />
          </div>
        ) : (
          <div className="space-y-2 ">
            <div className="flex  ml-1  items-center">
              {onSelectAll && selectedRows && (
                <>
                  <Checkbox
                    color="primary"
                    checked={selectedRows?.length === data?.length}
                    sx={{
                      padding: '0px',

                      '& .MuiSvgIcon-root': {
                        display: 'none',
                      },
                      '&::after': {
                        content: '""',
                        display: 'block',
                        width: '16px',
                        height: '16px',
                        borderRadius: '4px',
                      },
                    }}
                    icon={
                      <img
                        src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                        alt="unchecked"
                        style={{ width: 16, height: 16 }}
                      />
                    }
                    checkedIcon={
                      <img
                        src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                        alt="checked"
                        style={{ width: 16, height: 16 }}
                      />
                    }
                    onChange={onSelectAll}
                  />
                  <p className="font-medium -ml-2">Select All</p>{' '}
                </>
              )}
            </div>
            {data?.map((row, index) => (
              <MobileCard key={row[idKey]} row={row} index={index} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!hidePagination &&
        page !== undefined &&
        rowsPerPage !== undefined &&
        data?.length !== 0 &&
        totalRows > 10 &&
        totalRows !== undefined &&
        onPageChange && (
          <div
            className={`pagination-container ${paginationAlign === 'right' ? 'self-end' : ''} `}
          >
            <p className="pagination-total">
              Showing{' '}
              {Math.min(rowsPerPage, totalRows - (page - 1) * rowsPerPage)} of{' '}
              {totalRows} Records
            </p>
            <div className="pagination-links">
              <button
                onClick={handleFirstPage}
                disabled={isFirstPage}
                className="first-page-btn"
                style={{
                  cursor: isFirstPage ? 'default' : 'pointer',
                  opacity: isFirstPage ? 0.5 : 1,
                }}
              >
                {PrevPageIcon ? (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M11.727 12L12.667 11.06L9.61366 8L12.667 4.94L11.727 4L7.72699 8L11.727 12Z" />
                    <path d="M7.33344 12L8.27344 11.06L5.2201 8L8.27344 4.94L7.33344 4L3.33344 8L7.33344 12Z" />
                  </svg>
                ) : (
                  <span style={{ fontSize: '16px' }}>&laquo;</span>
                )}
              </button>

              <Pagination
                count={totalPages}
                page={page}
                onChange={onPageChange}
                variant="text"
                color="standard"
                shape="rounded"
              />

              <button
                onClick={handleLastPage}
                disabled={isLastPage}
                className="last-page-btn"
                style={{
                  cursor: isLastPage ? 'default' : 'pointer',
                  opacity: isLastPage ? 0.5 : 1,
                }}
              >
                {NextPageIcon ? (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M4.27301 4L3.33301 4.94L6.38634 8L3.33301 11.06L4.27301 12L8.27301 8L4.27301 4Z" />
                    <path d="M8.66656 4L7.72656 4.94L10.7799 8L7.72656 11.06L8.66656 12L12.6666 8L8.66656 4Z" />
                  </svg>
                ) : (
                  <span style={{ fontSize: '16px' }}>&raquo;</span>
                )}
              </button>
            </div>

            <div className="form-group pagination-dropdown">
              <FormControl variant="outlined" size="small">
                <Select
                  value={rowsPerPage}
                  onChange={handleRowsPerPageChange}
                  displayEmpty
                  IconComponent={(props) => (
                    <div {...props}>
                      {DropdownIcon ? (
                        <img src={DropdownIcon} alt="dropdown" />
                      ) : (
                        <span>▼</span>
                      )}
                    </div>
                  )}
                >
                  {[10, 15, 20].map((val) => (
                    <MenuItem key={val} value={val}>
                      {val} Per Page
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
          </div>
        )}
    </>
  );
};

export default CommonTable;
