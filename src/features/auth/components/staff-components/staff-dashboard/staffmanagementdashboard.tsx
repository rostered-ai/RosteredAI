import { Box, Checkbox, Menu, MenuItem, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import { Spinner } from '@/components/ui/spinner';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import InviteLinkRequestCard from '@/features/auth/components/staff-components/staff-dashboard/components/InviteLinkRequestCard';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { getUserAI } from '@/lib/auth';
import { StaffType } from '@/types/admin-components-types';

import AddIcon from '../../../../../assets/AddIconWhite.svg';
import FilterCaret from '../../../../../assets/FilterCaret.svg';
import SelectColumns from '../../../../../assets/SelectColumns.svg';
import ToolsIcons from '../../../../../assets/StaffToolsIcon.svg';
import { useRefetchData } from '../../admin-components/admin-store';
import { useStaff } from '../reuseablestores';
import SearchIcon from '@/assets/searchLocationIcon.svg';

import { useGetStaff } from './api/manage-staff';
import FilterStaffManagment from './components/filter-staff-managment';
import StaffManageDialog from './dailogs/staff-manage-dialog';
import { columnOptionsStaff } from './table/column-options-staff';
import { useExportStaffDetails } from './api/export-staff-details';
import { downloadCsvFilePost } from '@/services/apiservices';
import CloseIcon from '@mui/icons-material/Close';
import ExportStaffDialog from './dailogs/StaffExportDialog';
import ArchiveDialog from '@/components/confirm-dialog/ArchiveDialog';
import { useArchiveStaff } from './api/archive-team-member';
import { toast } from 'react-toastify';
import { usePermission } from '@/hooks/usePermission';
import NoAccessContent from '@/pages/NoAccessContent';
import { usePermissionContext } from '@/context/permission-context';

interface LookupOption {
  tblLookUpId: any;
  tblLookUpTypeId: any;
  name: string;
  status: number;
  createdBy: any;
  createdDate: string;
  modifiedBy: any | null;
  modifiedDate: string | null;
  locationName?: string | null; // Added property
  areaName?: string | null; // Added property
  tenantLocationId?: string | null;
  tenantAreaId?: string | null;
}

export const StaffManagement = () => {
  const { hasPermission } = usePermissionContext();
  const staffPermission = {
    isView: hasPermission('StaffManagement.StaffManagement', 'view'),
    isManage: hasPermission('StaffManagement.StaffManagement', 'manage'),
    isDelete: hasPermission('StaffManagement.StaffManagement', 'delete'),
  };
  const staffDetailsPermission = {
    isView: hasPermission('StaffManagement.StaffDetailsProfile', 'view'),
    isManage: hasPermission('StaffManagement.StaffDetailsProfile', 'manage'),
    isDelete: hasPermission('StaffManagement.StaffDetailsProfile', 'delete'),
  };

  const [lookupOptions, setLookupOptions] = useState<
    Record<string, LookupOption[]>
  >({});
  const [isLookupLoaded, setIsLookupLoaded] = useState(false);
  const [staffData, setStaffData] = useState<StaffType[]>([]);
  const { changeValueStaff } = useStaff();
  const [loading, setLoading] = useState(false);
  const user = getUserAI();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [exportStaffDialog, setExportStaff] = useState<boolean>(false);
  const [selectedRows, setSelectedRows] = useState<any>([]);
  const [dialogMode, setDialogMode] = useState<string>('');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const { refetchData } = useRefetchData();
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    newPage: number,
  ) => {
    setPage(newPage);
  };
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof StaffType>('createdDate');
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({ status: ['Active', 'Inactive'] });
  const [selectedColumns, setSelectedColumns] = useState(
    columnOptionsStaff.map((col: any) => col.id),
  );
  const [anchorElDisplay, setAnchorElDisplay] = useState<HTMLElement | null>(
    null,
  );
  const [totalData, setTotalData] = useState<number>(0);
  const [currentStaffId, setCurrentStaffId] = useState<string>('');
  const [archiveModel, setArchiveModel] = useState<boolean>(false);
  const debouncedSearch = useDebouncedValue(search, 300);

  const listStaff = useGetStaff({
    mutationConfig: {
      onSuccess: (data: any) => {
        setTotalData(data.totalRecords);

        setStaffData(data.staffResponseListWithoutTotalCount);
      },
      onError: () => {
        setStaffData([]);
        setTotalData(0);
      },
    },
  });
  const navigate = useNavigate();
  const exportStaff = useExportStaffDetails({
    mutationConfig: {
      onSuccess: (data: any) => {
        // setTotalData(data.totalRecords);
        // setStaffData(data.staffResponseListWithoutTotalCount);
      },
      onError: () => {
        setStaffData([]);
        setTotalData(0);
      },
    },
  });

  const handleExportStaff = async () => {
    const data: any = {
      tenantId: '00000000-0000-0000-0000-000000000000',
      staffIds: selectedRows,
    };
    try {
      await downloadCsvFilePost(
        'staff',
        `/staff-details-export`,
        data,
        'staffDetails.csv',
      );
    } catch (err: any) {
      console.error('Error fetching data:', err);
    }
  };

  useEffect(() => {
    const statusMap: Record<string, string> = { Inactive: '0', Active: '1' };
    const statusString =
      selectedFilters?.status?.map((status) => statusMap[status]).join(',') ||
      '';
    listStaff.mutate({
      data: {
        search: debouncedSearch,
        sortBy: orderBy,
        order: order,
        status: statusString && statusString.length === 1 ? statusString : null,
        page: page,
        pageSize: rowsPerPage,
        tenantID: user?.tenantId,
        locationFilter:
          (lookupOptions.locations || [])
            .filter((loc) =>
              selectedFilters.locations?.includes(String(loc.tenantLocationId)),
            )
            .map((loc) => loc.locationName)
            .toString() || '',
        awardTagsFilter: selectedFilters?.awards?.toString() || '',
        qualificationFilter: selectedFilters?.qualifications?.toString() || '',
        positionsFilter: selectedFilters?.position?.toString() || '',
        areaFilter:
          (lookupOptions.area || [])
            .filter((loc) =>
              selectedFilters.area?.includes(String(loc.tenantAreaId)),
            )
            .map((loc) => loc.areaName)
            .toString() || '',
        permissionFilter: selectedFilters?.permissions?.toString() || '',
        payGroupFilter: selectedFilters?.payGroup?.toString() || '',
        payrollIDFilter:
          selectedFilters?.payrollId?.toString() ||
          '00000000-0000-0000-0000-000000000000',
      },
    });
    setSelectedRows([]);
  }, [
    page,
    debouncedSearch,
    orderBy,
    order,
    refetchData,
    selectedFilters,
    rowsPerPage,
  ]);

  const handleSelectRow = (id: string) => {
    setSelectedRows((prevSelected: any) =>
      prevSelected.includes(id)
        ? prevSelected.filter((rowId: any) => rowId !== id)
        : [...prevSelected, id],
    );
  };

  const handleRowsPerPageChange = (newRowsPerPage: number) => {
    setRowsPerPage(newRowsPerPage);
    setPage(1);
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedRows(staffData.map((row: StaffType) => row.tblStaffId));
    } else {
      setSelectedRows([]);
    }
  };
  const handleSearchChange = (value: string) => {
    setPage(1);
    setSearch(value);
  };
  const handleRequestSort = (property: keyof StaffType) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleBulkDialogOpen = (mode: string) => {
    setDialogMode(mode);
    setModalOpen(true);
  };

  const handleColumnToggle = (columnId: any) => {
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
  const handleLocationClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleToolsClose = () => {
    setAnchorEl(null);
  };
  const handleCloseDisplay = () => {
    setAnchorElDisplay(null);
  };

  const bulkActions = [
    {
      text: 'Add Locations',
      action: handleBulkDialogOpen,
      mode: 'add-locations-bulk',
    },
    {
      text: 'Set Actions',
      action: handleBulkDialogOpen,
      mode: 'status-change-bulk',
    },
    {
      text: 'Set Stress Profile',
      action: handleBulkDialogOpen,
      mode: 'delete-bulk',
    },
    {
      text: 'Add Training',
      action: handleBulkDialogOpen,
      mode: 'add-training-bulk',
    },
    {
      text: 'Send Message',
      action: handleBulkDialogOpen,
      mode: 'add-training-bulk',
    },
    {
      text: 'Sync with Xero',
      action: handleBulkDialogOpen,
      mode: 'add-training-bulk',
    },
    {
      text: 'Set Pay Rates',
      action: handleBulkDialogOpen,
      mode: 'add-training-bulk',
    },
    {
      text: 'Set Leave Balance',
      action: handleBulkDialogOpen,
      mode: 'add-training-bulk',
    },
    {
      text: 'Add Leave Entitlement',
      action: handleBulkDialogOpen,
      mode: 'add-training-bulk',
    },
    {
      text: 'Archive Team Member',
      action: handleBulkDialogOpen,
      mode: 'archive-team-bulk',
    },
    {
      text: 'Set Regular Working Hours',
      action: handleBulkDialogOpen,
      mode: 'add-training-bulk',
    },
    {
      text: 'Send Invitation',
      action: handleBulkDialogOpen,
      mode: 'send-invitation-bulk',
    },
    {
      text: 'Set Standard Hours',
      action: handleBulkDialogOpen,
      mode: 'add-training-bulk',
    },
    {
      text: 'Export Team Member Details',
      action: () => handleExportStaff(),
      mode: 'add-training-bulk',
    },
  ];

  const staffActionsConfig = [
    {
      key: 'edit',
      text: staffPermission.isManage ? 'View/Edit Profile' : 'View Profile',
      action: (row: any) => {
        changeValueStaff(row); // this should update Zustand store
        localStorage.setItem('selectedStaff', row.tblStaffId);
        navigate('/app/staff-details');
      },
      mode: 'edit',
      require: 'isManage',
    },
    {
      key: 'edit',
      text: 'Send Invitation',
      action: () => {},
      mode: 'edit',
      require: 'isManage',
    },
    {
      key: 'edit',
      text: 'Send Message',
      action: () => {},
      mode: 'edit',
      require: 'isManage',
    },
    {
      key: 'edit',
      text: 'Archive Staff',
      action: (row: any) => {
        setCurrentStaffId(row.tblStaffId);
        setArchiveModel(true);
      },
      mode: 'edit',
      require: 'isDelete',
    },
  ];

  const actionsCheckForPermission = (config: any[], permission: any) => {
    return config
      .filter((item) => {
        if (!item.require) return true;
        return permission?.[item.require] === true;
      })
      .map((item) => ({
        key: item.key,
        text: item.text,
        action: item.action,
        mode: item.mode || 'edit',
      }));
  };

  const actions = actionsCheckForPermission(
    staffActionsConfig,
    staffPermission,
  );
  const selectedStaff = staffData.filter((i) =>
    selectedRows.includes(i?.tblStaffId),
  );
  const toolsActions = [
    {
      text: 'Export (CSV, XLSX, PDF)',
      action: () => setExportStaff(true),
      mode: 'sendmail',
    },
    {
      text: 'Download templates',
      action: () => console.log('tools'),
      mode: 'tag',
    },
  ];
  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setSearchQuery(e.target.value);
  };

  const archiveStaff = useArchiveStaff({
    mutationConfig: {
      onSuccess: () => {
        toast.success('Team Member Archive Successfully.');
        setArchiveModel(false);
        setSelectedFilters({});
      },
      onError: () => {},
    },
  });

  const handleArchiveStaff = () => {
    archiveStaff.mutate({
      data: {
        staffIds: currentStaffId,
        modifiedBy: user?.id,
      },
    });
  };

  const archiveAction = [
    {
      label: 'No, Cancel',
      onClick: () => setArchiveModel(false),
      variant: 'none',
      disabled: archiveStaff.isPending,
    },
    {
      label: archiveStaff.isPending ? 'Archiving' : 'Ok Archive It.',
      onClick: () => {
        handleArchiveStaff();
      },
      variant: 'danger',
      disabled: archiveStaff.isPending,
    },
  ];

  return (
    <div>
      <div className="inner-page-title bg-light  flex">
        <div className="page-title-text">
          <h3>Staff Management</h3>
        </div>
        <div className="page-title-buttons flex">
          <button
            onClick={handleLocationClick}
            className="btn btn-dark btn-small"
          >
            <img
              src={ToolsIcons}
              style={{ marginRight: '5px' }}
              alt="tools-icon"
            />
            <span>Tools</span>
          </button>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleToolsClose}
            MenuListProps={{
              'aria-labelledby': 'basic-button',
            }}
            sx={{
              '& .MuiPaper-root': {
                width: '200px',
                borderRadius: '12px',
                marginTop: '10px',
                boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
              },
            }}
          >
            {toolsActions.map((item, index) => (
              <MenuItem
                key={index}
                onClick={() => {
                  handleToolsClose();
                }}
                sx={{
                  textAlign: 'center',
                  transition: '0.3s',
                  '&:hover': {
                    color: '#01ADEF',
                    backgroundColor: 'rgba(1, 173, 239, 0.1)',
                  },
                }}
              >
                <span className="py-1" onClick={() => item.action()}>
                  {item.text}
                </span>
              </MenuItem>
            ))}
          </Menu>
          {staffPermission.isManage && (
            <button
              className="btn btn-primary btn-small"
              onClick={() => navigate('/app/add-new-staff')}
            >
              <img src={AddIcon} alt="tools-icons" />
              Add Staff
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex h-full items-center justify-center">
          <Spinner />
        </div>
      ) : (
        <>
          {staffPermission.isView && (
            <div className="inner-page-container">
              <InviteLinkRequestCard />
              <div className="staff-filters table-filters">
                <TableFilterSection
                  isFilter={true}
                  onSearchChange={handleSearchChange}
                  actions={bulkActions}
                  selectedRowsCount={selectedRows.length}
                  bulkactionsWidth={'240px'}
                  searchPlaceholderText="Search by employee name. Email, or payroll ID"
                  filterComponent={
                    <FilterStaffManagment
                      selectedFilters={selectedFilters}
                      setSelectedFilters={setSelectedFilters}
                      isLoaded={isLookupLoaded}
                      setIsLoaded={setIsLookupLoaded}
                      lookupOptions={lookupOptions}
                      setLookupOptions={setLookupOptions}
                    />
                  }
                />

                <button
                  className="btn btn-outline-dark display-table-grid-btn btn-medium"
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
                  sx={{
                    width: '60%',
                    padding: '0px',
                  }}
                  PaperProps={{
                    sx: {
                      borderRadius: '15px',
                      marginTop: '10px',
                      padding: '0px',
                      minWidth: anchorElDisplay?.clientWidth,
                      maxWidth: anchorElDisplay?.clientWidth,
                    },
                  }}
                  anchorEl={anchorElDisplay}
                  open={Boolean(anchorElDisplay)}
                  onClose={handleCloseDisplay}
                >
                  <Box p={1} sx={{ borderBottom: '1px solid #E0E0E0' }}>
                    <TextField
                      fullWidth
                      type="text"
                      placeholder="Search"
                      variant="outlined"
                      size="small"
                      value={searchQuery}
                      onChange={handleSearchInputChange}
                      onKeyDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <img
                              src={SearchIcon}
                              alt="search"
                              style={{
                                width: '16px',
                                height: '16px',
                                marginRight: '4px',
                              }}
                            />
                          ),
                          endAdornment: searchQuery ? (
                            <CloseIcon
                              sx={{ fontSize: 18, cursor: 'pointer' }}
                              onClick={() => {
                                setSearchQuery('');
                              }}
                            />
                          ) : null,
                        },
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '6px',
                          backgroundColor: '#FFFFFF',
                          border: 'none',
                          paddingLeft: '12px',
                          '& fieldset': {
                            border: 'none',
                          },
                          '&:hover fieldset': {
                            border: 'none',
                          },
                          '&.Mui-focused fieldset': {
                            border: 'none',
                          },
                        },
                        '& .MuiInputBase-input': {
                          padding: '4px 4px',
                          fontSize: '16px',
                          lineHeight: '13px',

                          '&::placeholder': {
                            fontSize: '13px',
                          },
                        },
                        '& .MuiInputAdornment-root': {
                          marginRight: '4px',
                          height: '100%',
                          maxHeight: 'none',
                        },
                      }}
                    />
                  </Box>
                  {columnOptionsStaff
                    .filter((type) =>
                      type?.label
                        ?.toLowerCase()
                        ?.includes(searchQuery.toLowerCase()),
                    )
                    .map((col: any) => (
                      <MenuItem
                        key={col?.id}
                        onClick={() => handleColumnToggle(col.id)}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          paddingY: '10px !important',
                          padding: '5px 10px',
                          whiteSpace: 'normal',
                          maxWidth: '100%',
                        }}
                      >
                        <Checkbox
                          checked={selectedColumns.includes(col.id)}
                          icon={
                            <img
                              src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                              alt="unchecked"
                              style={{ minWidth: '20px', minHeight: '20px' }}
                            />
                          }
                          checkedIcon={
                            <img
                              src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                              alt="checked"
                              style={{ minWidth: '20px', minHeight: '20px' }}
                            />
                          }
                        />{' '}
                        {col?.label}
                      </MenuItem>
                    ))}
                </Menu>
              </div>
              <CommonTable<StaffType>
                isLoader={listStaff.isPending}
                columns={columnOptionsStaff.filter((col) =>
                  selectedColumns.includes(col.id),
                )}
                data={staffData}
                idKey={'tblStaffId' as keyof StaffType}
                onSelectRow={handleSelectRow}
                selectedRows={selectedRows}
                onSelectAll={handleSelectAll}
                page={page}
                rowsPerPage={rowsPerPage}
                totalRows={totalData}
                onPageChange={handlePageChange}
                order={order}
                orderBy={orderBy}
                onRequestSort={handleRequestSort}
                onRowsPerPageChange={handleRowsPerPageChange}
                actions={actions}
                actionTooltip={true}
              />
            </div>
          )}
          <ExportStaffDialog
            open={exportStaffDialog}
            onClose={() => setExportStaff(false)}
            selectedStaff={staffData.map((row: StaffType) => row.tblStaffId)}
            rowsPerPage={rowsPerPage}
            totalData={totalData}
          />
          {modalOpen && (
            <StaffManageDialog
              open={modalOpen}
              onClose={(isReset = false) => {
                setModalOpen(false);
                if (isReset) {
                  setSelectedFilters({});
                }
                setSelectedRows([]);
              }}
              modes={dialogMode}
              userData={selectedStaff}
              bulkIds={selectedRows}
            />
          )}

          {!staffPermission.isView && <NoAccessContent />}

          {archiveModel && (
            <ArchiveDialog
              onClose={() => setArchiveModel(false)}
              open={archiveModel}
              title="Are you sure you want to archive?"
              actions={archiveAction}
            />
          )}
        </>
      )}
    </div>
  );
};
