/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import React, { useState } from 'react';

import { postData } from '@/services/apiservices';

import 'react-toastify/dist/ReactToastify.css';
import { TenantArea } from '@/types/api';

import FilterCaret from '../../../../assets/FilterCaret.svg';
import SearchIcon from '../../../../assets/SearchStaff.svg';

// eslint-disable-next-line import/no-unresolved
// eslint-disable-next-line import/no-unresolved

// eslint-disable-next-line import/order
// eslint-disable-next-line import/order
// eslint-disable-next-line import/order
import {
  CircularProgress,
  InputAdornment,
  Menu,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import {
  uerLocationDetails,
  useAPITrigger,
} from '../staff-components/reuseablestores';
import classes from '../tenant-components/TenantRegistrationMain.module.css';

// eslint-disable-next-line import/order
import { useNavigate } from 'react-router-dom';
import { AddAreaDialog } from './edit-location/add-area-dialog';
import LocationDialogs from './location-dialogs';
import LocationFilter from './location-filter';
import { useLocationData } from '../admin-components/admin-store';
import { DeleteConfirmationDialog } from './edit-location/delete-confirmation-dialog';
import ArchiveLocationDialog from './edit-location/archive-location-dialog';
import DeleteLocationDialog from './edit-location/delete-location-dialog';
import EmptyData from '@/components/ui/empty-data/empty-data';
import { DrawerState } from './type';
import CloseIcon from '@mui/icons-material/Close';
import { useLocationDataFetcher } from '@/hooks/useLocationDataFetcher';
import { TableAction } from './updatedList/type';
import LocationAreaList from './updatedList/LocationAreaList';
import NoAccessContent from '@/pages/NoAccessContent';
import { usePermissionContext } from '@/context/permission-context';

export default function LocationDashboard({
  openDrawer,
  setOpenDrawer,
  setSelectedLocationId,
  selectedLocationId,
  setSelectedArea,
  selectedArea,
}: {
  openDrawer: DrawerState;
  setOpenDrawer: React.Dispatch<React.SetStateAction<DrawerState>>;
  setSelectedLocationId: React.Dispatch<React.SetStateAction<any>>;
  selectedLocationId: any;
  setSelectedArea: React.Dispatch<React.SetStateAction<any>>;
  selectedArea: any;
}) {
  const navigate = useNavigate();
  const { hasPermission } = usePermissionContext();
  const locationPermission = {
    isView: hasPermission('LocationsAreas.LocationsAreas', 'view'),
    isManage: hasPermission('LocationsAreas.LocationsAreas', 'manage'),
    isDelete: hasPermission('LocationsAreas.LocationsAreas', 'delete'),
  };
  const areaPermission = {
    isView: hasPermission('LocationsAreas.AreaManagement', 'view'),
    isManage: hasPermission('LocationsAreas.AreaManagement', 'manage'),
    isDelete: hasPermission('LocationsAreas.AreaManagement', 'delete'),
  };

  const modalType = 'add';
  const [actionMenuAnchor, setActionMenuAnchor] = useState<{
    [key: string]: HTMLElement | null;
  }>({});
  const [searchByKeywords, setSearchKeywords] = useState('');
  const [searchByTags, setSearchByTags] = useState('');
  const { changeValue } = useAPITrigger();

  // Zustand store for location data
  const {
    locationData,
    allData,
    isLoading: load,
    setLocationData,
    toggleLocationOpen,
    expandAllLocations,
    collapseAllLocations,
  } = useLocationData();
  const { fetchAndUpdateLocationData } = useLocationDataFetcher();

  const { changeValueLocation } = uerLocationDetails();
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [extraTags, setExtraTags] = useState<any[]>([]);
  const [expand, setExpand] = useState<boolean>(false);
  const [filterMenu, setFilterMenu] = useState<null | HTMLElement>(null);
  const [locationDialog, setLocationDialog] = useState<boolean>(false);
  const [locationDialogMode, setLocationMode] = useState<string>('');
  const [selectedLocation, setSelectedLocation] = useState<any>();
  // const [selectedLocationId, setSelectedLocationId] = useState<any>();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
  const [isDeleteLocationOpen, setIsDeleteLocationOpen] =
    useState<boolean>(false);
  const [isArchiveDialogOpen, setIsArchiveDialogOpen] =
    useState<boolean>(false);
  const [areaId, setAreaId] = useState<any>(null);
  const [qualificationAnchorEl, setQualificationAnchorEl] =
    useState<null | HTMLElement>(null);
  const [selectedAreaQualifications, setSelectedAreaQualifications] =
    useState<any>(null);
  const [staffAnchorEl, setStaffAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedAreaStaff, setSelectedAreaStaff] = useState<any>(null);
  const [managerAnchorEl, setManagerAnchorEl] = useState<null | HTMLElement>(
    null,
  );
  const [selectedAreaManagers, setSelectedAreaManagers] = useState<any>(null);
  const [areaName, setAreaName] = useState<string>('');
  const handleFilterOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setFilterMenu(event.currentTarget);
  };
  const handleFilterClose = () => {
    setFilterMenu(null);
  };
  const handleClick = (
    event: React.MouseEvent<HTMLDivElement>,
    tags: any[],
  ) => {
    setAnchorEl(event.currentTarget);
    setExtraTags(tags.slice(1));
  };
  const handleStaffClick = (
    event: React.MouseEvent<HTMLDivElement>,
    area: TenantArea,
  ) => {
    setStaffAnchorEl(event.currentTarget);
    setSelectedAreaStaff(area);
  };
  const handleManagerClick = (
    event: React.MouseEvent<HTMLDivElement>,
    area: TenantArea,
  ) => {
    setManagerAnchorEl(event.currentTarget);
    setSelectedAreaManagers(area);
  };
  const handleArchiveDialogClose = () => {
    setIsArchiveDialogOpen(false);
  };
  const handleExpand = () => {
    if (expand) {
      setExpand(false);
      collapseAllLocations();
    } else {
      setExpand(true);
      expandAllLocations();
    }
  };
  const handleClose = () => {
    setAnchorEl(null);
    setExtraTags([]);
  };

  const handleLocationDialog = (data: any, mode: string) => {
    setLocationMode(mode);
    setSelectedLocation(data);
    setLocationDialog(true);
  };

  const opend = Boolean(anchorEl);

  const renderTags = (tags: any) => {
    if (tags.length === 0) return null;

    if (tags.length === 1) {
      // Show single tag as-is
      return (
        <div
          style={{ backgroundColor: tags[0].color }}
          className="mt-1 w-fit rounded-2xl px-4 py-2 text-center"
        >
          {tags[0].tag[0]}
        </div>
      );
    } else {
      return (
        <div className="-ml-1 flex items-center gap-2">
          <div
            className="  w-fit rounded-3xl px-4 py-2 text-center"
            style={{ backgroundColor: tags[0].color }}
          >
            {tags[0].tag[0]}
          </div>
          <div
            className="badge badge-light has-action"
            onClick={(event) => handleClick(event, tags)}
          >
            {tags.length > 2 ? 2 : tags.length > 1 ? 1 : 0}+
          </div>
        </div>
      );
    }
  };
  const renderStaffNames = (staffNames: string[], area: TenantArea) => {
    if (!staffNames || staffNames.length === 0) {
      return (
        <span className="cursor-pointer text-[#01ADEF] underline">
          Add staff
        </span>
      );
    }
    if (staffNames.length === 1) {
      return staffNames[0];
    } else {
      return (
        <div className="flex items-center gap-2">
          <span>{staffNames[0]}</span>
          <div
            className="badge badge-light has-action"
            onClick={(event) => handleStaffClick(event, area)}
          >
            {staffNames.length - 1}+
          </div>
        </div>
      );
    }
  };

  const renderManagerNames = (managerNames: string[], area: TenantArea) => {
    if (!managerNames || managerNames.length === 0) {
      return '-';
    }
    if (managerNames.length === 1) {
      return managerNames[0];
    } else {
      return (
        <div className="flex items-center gap-2">
          <span>{managerNames[0]}</span>
          <div
            className="badge badge-light has-action"
            onClick={(event) => handleManagerClick(event, area)}
          >
            {managerNames.length - 1}+
          </div>
        </div>
      );
    }
  };
  const qualificationPopoverOpen = Boolean(qualificationAnchorEl);
  const staffPopoverOpen = Boolean(staffAnchorEl);
  const managerPopoverOpen = Boolean(managerAnchorEl);

  const handleDialogClose = () => {
    setSelectedArea(null);
    setOpen(false);
  };
  const handleQualificationClick = (
    event: React.MouseEvent<HTMLDivElement>,
    area: TenantArea,
  ) => {
    setQualificationAnchorEl(event.currentTarget);
    setSelectedAreaQualifications(area);
  };
  const handleQualificationClose = () => {
    setQualificationAnchorEl(null);
    setSelectedAreaQualifications(null);
  };
  const handleStaffClose = () => {
    setStaffAnchorEl(null);
    setSelectedAreaStaff(null);
  };
  const handleManagerClose = () => {
    setManagerAnchorEl(null);
    setSelectedAreaManagers(null);
  };
  const handleDeleteArea = (id: any) => {
    (async () => {
      try {
        const response = await postData(
          'tenant',
          `/api/Tenant/delete-tenant-area?ID=${id}`,
          {},
        );
        changeValue((prev: any) => prev + 1);
      } catch (err) {
        console.error(err);
      }
    })();
  };
  const requestTagSearch = (searchedVal: string) => {
    if (searchedVal.length === 0) {
      setLocationData(allData);
    } else {
      const searchTerm = searchedVal.toLowerCase();

      const filteredRows = allData
        .map((row: any) => {
          const isMatch = row?.areas?.some((area: any) => {
            if (Array.isArray(area?.addTagAndColors)) {
              return area.addTagAndColors.some((tagItem: any) => {
                if (Array.isArray(tagItem?.tag)) {
                  return tagItem.tag.some((tag: string) =>
                    tag.toLowerCase().includes(searchTerm),
                  );
                }
                return false;
              });
            }
            return false;
          });

          if (isMatch) {
            return { ...row, open: true };
          }

          return null;
        })
        .filter(Boolean);

      setLocationData(filteredRows as typeof allData);
    }
  };
  const requestSearch = (searchedVal: string) => {
    if (searchedVal.length === 0) {
      setLocationData(allData);
    } else {
      const filteredRows = allData
        .map((row: any) => {
          const searchTerm = searchedVal.toLowerCase();

          const isMatch =
            row?.locationName?.toLowerCase().includes(searchTerm) ||
            row?.addressLine1?.toLowerCase().includes(searchTerm) ||
            row?.addressLine2?.toLowerCase().includes(searchTerm) ||
            row?.city?.toLowerCase().includes(searchTerm) ||
            row?.state?.toLowerCase().includes(searchTerm) ||
            row?.areas?.some((area: any) =>
              area?.areaName?.toLowerCase().includes(searchTerm),
            );

          if (isMatch) {
            return { ...row, open: true };
          }

          return null;
        })
        .filter(Boolean);

      setLocationData(filteredRows as typeof allData);
    }
  };

  const toggleOpen = (index: any) => {
    toggleLocationOpen(index);
  };

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    rowId: string,
  ) => {
    event.preventDefault();

    // Make sure we have a valid target element
    const targetElement = event.currentTarget;
    setActionMenuAnchor((prevState) => ({
      ...prevState,
      [rowId]: targetElement,
    }));
  };
  const openDeleteDialog = (area: any, areaName: string) => {
    setAreaId(area);
    setAreaName(areaName);
    setIsDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setAreaId(null);
  };

  const closeDeleteLocation = () => {
    setIsDeleteLocationOpen(false);
  };
  const handleMenuClose = () => {
    setActionMenuAnchor({});
  };
  const handleDialogLocationClose = () => {
    setLocationDialog(false);
    setLocationMode('');
  };
  const locationActions: TableAction[] = [
    locationPermission.isManage
      ? {
          text: 'Edit Setting',
          action: (area: any) => {
            changeValueLocation(area);
            localStorage.setItem('selectedLocationId', area?.tenantLocationId); // Save to localStorage
            navigate('/app/edit-location');
          },
          mode: 'edit',
        }
      : null,
    locationPermission.isManage
      ? {
          text: 'Copy Setting',
          action: handleLocationDialog,
          mode: 'copysetting',
        }
      : null,
    locationPermission.isManage
      ? {
          text: 'Duplicate',
          action: handleLocationDialog,
          mode: 'duplicate',
        }
      : null,
    locationPermission.isManage
      ? {
          text: 'Message All',
          action: () => console.log('hello'),
          mode: 'changestatus',
        }
      : null,
    locationPermission.isDelete
      ? {
          text: 'Archive Location',
          action: (location: any) => {
            setIsArchiveDialogOpen(true);
            changeValueLocation(location);
          },
          mode: 'delete',
        }
      : null,
    locationPermission.isDelete
      ? {
          text: 'Delete Location',
          action: (location: any) => {
            setIsDeleteLocationOpen(true);
            changeValueLocation(location);
          },
          mode: 'delete',
        }
      : null,
  ].filter((action) => action !== null) as TableAction[];

  const renderQualifications = () => {
    return (
      <Table>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold' }}>
              Required Qualifications
            </TableCell>
            <TableCell sx={{ fontWeight: 'bold' }}>Required Staff</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {selectedAreaQualifications.selectedQualifications.map(
            (qualification: any, index: number) => (
              <TableRow
                key={qualification.id}
                sx={{
                  backgroundColor: index % 2 === 0 ? '#f5fcff' : '#ffffff',
                }}
              >
                <TableCell>
                  <Typography
                    sx={{
                      fontWeight: 500,
                    }}
                  >
                    {qualification.reqQualification}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography
                    sx={{
                      fontWeight: 500,
                    }}
                  >
                    {qualification.value || '-'}
                  </Typography>
                </TableCell>
              </TableRow>
            ),
          )}
        </TableBody>
      </Table>
    );
  };

  const renderStaff = () => {
    return (
      <Table>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold' }}>Staff Members</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {selectedAreaStaff.staffNames.map(
            (staffName: string, index: number) => (
              <TableRow
                key={`staff-${staffName}-${index}`}
                sx={{
                  backgroundColor: index % 2 === 0 ? '#f5fcff' : '#ffffff',
                }}
              >
                <TableCell>
                  <Typography
                    sx={{
                      fontWeight: 500,
                    }}
                  >
                    {staffName}
                  </Typography>
                </TableCell>
              </TableRow>
            ),
          )}
        </TableBody>
      </Table>
    );
  };

  const renderManagers = () => {
    return (
      <Table>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold' }}>Managers</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {selectedAreaManagers.managerNames.map(
            (managerName: string, index: number) => (
              <TableRow
                key={`manager-${managerName}-${index}`}
                sx={{
                  backgroundColor: index % 2 === 0 ? '#f5fcff' : '#ffffff',
                }}
              >
                <TableCell>
                  <Typography
                    sx={{
                      fontWeight: 500,
                    }}
                  >
                    {managerName}
                  </Typography>
                </TableCell>
              </TableRow>
            ),
          )}
        </TableBody>
      </Table>
    );
  };

  const handleEditButtonClick = (item: any) => {
    if (!item) return;

    setSelectedLocationId(item.tenantLocationId);
    setSelectedArea(item);
    setOpenDrawer((prev: any) => ({
      ...prev,
      editAreaDrawer: true,
    }));
  };

  const renderContent = () => {
    if (load) return <CircularProgress className={classes.circularProgress} />;

    if (!locationPermission.isView && !areaPermission.isView)
      return <NoAccessContent />;

    if (!locationData?.length)
      return (
        <div className="flex flex-col items-center justify-center py-10">
          <EmptyData />
        </div>
      );

    return (
      <LocationAreaList
        locationData={locationData}
        locationActions={locationActions}
        changeValueLocation={changeValueLocation}
        handleMenuOpen={handleMenuOpen}
        handleMenuClose={handleMenuClose}
        actionMenuAnchor={actionMenuAnchor}
        renderStaffNames={renderStaffNames}
        renderManagerNames={renderManagerNames}
        renderTags={renderTags}
        toggleOpen={toggleOpen}
        handleQualificationClick={handleQualificationClick}
        qualificationAnchorEl={qualificationAnchorEl}
        qualificationPopoverOpen={qualificationPopoverOpen}
        handleQualificationClose={handleQualificationClose}
        selectedAreaQualifications={selectedAreaQualifications}
        renderQualifications={renderQualifications}
        staffAnchorEl={staffAnchorEl}
        staffPopoverOpen={staffPopoverOpen}
        handleStaffClose={handleStaffClose}
        selectedAreaStaff={selectedAreaStaff}
        renderStaff={renderStaff}
        managerAnchorEl={managerAnchorEl}
        managerPopoverOpen={managerPopoverOpen}
        handleManagerClose={handleManagerClose}
        selectedAreaManagers={selectedAreaManagers}
        renderManagers={renderManagers}
        handleEditButtonClick={handleEditButtonClick}
        openDeleteDialog={openDeleteDialog}
        extraTags={extraTags}
        opend={opend}
        anchorEl={anchorEl}
        handleClose={handleClose}
        openDrawer={openDrawer}
        setOpenDrawer={setOpenDrawer}
        setSelectedLocationId={setSelectedLocationId}
      />
    );
  };

  return (
    <>
      {locationPermission.isView && (
        <div className="location-search-container flex flex-wrap justify-between">
          <div className="form-container flex flex-wrap">
            <div className="form-group small-input filter-search">
              <TextField
                type="text"
                color="info"
                autoComplete="false"
                placeholder="Search by location & area"
                size="small"
                name="PostCode"
                value={searchByKeywords}
                onChange={(event: any) => {
                  requestSearch(event.target.value);
                  setSearchKeywords(event.target.value);
                }}
                InputProps={{
                  endAdornment: !searchByKeywords.length ? (
                    <InputAdornment position="end">
                      <img alt="micro" src={SearchIcon} />
                    </InputAdornment>
                  ) : (
                    <CloseIcon
                      sx={{ fontSize: 18, cursor: 'pointer' }}
                      onClick={() => {
                        setSearchKeywords('');
                        requestSearch('');
                      }}
                    />
                  ),
                  autoComplete: 'new-password',
                }}
                sx={{
                  width: '380px',
                  '& .MuiInputBase-root': {
                    height: '35px',
                  },
                }}
              />
            </div>
            <div className="form-group small-input filter-search">
              <TextField
                type="text"
                color="info"
                autoComplete="false"
                placeholder="Search by Tags"
                size="small"
                name="PostCode"
                value={searchByTags}
                onChange={(event: any) => {
                  requestTagSearch(event.target.value);
                  setSearchByTags(event.target.value);
                }}
                InputProps={{
                  endAdornment: !searchByTags.length ? (
                    <InputAdornment position="end">
                      <img alt="micro" src={SearchIcon} />
                    </InputAdornment>
                  ) : (
                    <CloseIcon
                      sx={{ fontSize: 18, cursor: 'pointer' }}
                      onClick={() => {
                        setSearchByTags('');
                        requestTagSearch('');
                      }}
                    />
                  ),
                  autoComplete: 'new-password',
                }}
                sx={{
                  width: '380px',
                  '& .MuiInputBase-root': {
                    height: '40px',
                  },
                }}
              />
            </div>
            {filterMenu ? (
              <div>
                <button
                  className="btn btn-outline-primary filter-btn btn-medium"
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
                  <span>Filter</span>
                  <img src={FilterCaret} alt="filter-caret" />
                </button>
              </div>
            ) : (
              <div>
                <button
                  className="btn btn-outline-dark filter-btn btn-medium"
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
                  <span>Filter</span>
                  <img src={FilterCaret} alt="filter-caret" />
                </button>
              </div>
            )}
            <Menu
              anchorEl={filterMenu}
              open={Boolean(filterMenu)}
              onClose={handleFilterClose}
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
                '& .MuiPaper-root': {
                  width: '470px',
                  borderRadius: '12px',
                  marginTop: 2,
                  boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.4)', // Soft shadow
                },
              }}
            >
              <LocationFilter />
            </Menu>
          </div>
          <div className="">
            <button
              className="btn btn-outline-dark expand-btn btn-medium"
              id="basic-button"
              aria-haspopup="true"
              onClick={handleExpand}
            >
              {expand ? (
                <>
                  {' '}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="10"
                    height="16"
                    viewBox="0 0 10 16"
                    fill="currentColor"
                  >
                    <path d="M10.0791 9.88541L9.25423 10.7085L4.99998 6.45658L0.745732 10.7085L-0.0791016 9.88308L4.17515 5.6335C4.39393 5.41478 4.69062 5.29191 4.99998 5.29191C5.30934 5.29191 5.60603 5.41478 5.82482 5.6335L10.0791 9.88541Z" />
                  </svg>
                  <span>Collapse All Location</span>
                </>
              ) : (
                <>
                  {' '}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="10"
                    height="16"
                    viewBox="0 0 10 16"
                    fill="currentColor"
                  >
                    <path d="M-0.0790654 6.11459L0.745769 5.2915L5.00002 9.54342L9.25427 5.2915L10.0791 6.11692L5.82485 10.3665C5.60607 10.5852 5.30938 10.7081 5.00002 10.7081C4.69066 10.7081 4.39397 10.5852 4.17518 10.3665L-0.0790654 6.11459Z" />
                  </svg>
                  <span>Expand All Location</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
      <div className="set-location-container form-group">{renderContent()}</div>
      {locationDialog && (
        <LocationDialogs
          open={locationDialog}
          onClose={handleDialogLocationClose}
          modes={locationDialogMode}
          locationData={selectedLocation}
        />
      )}
      {open && (
        <AddAreaDialog
          open={open}
          modalType={modalType}
          selectedArea={selectedArea}
          locationId={selectedLocationId}
          onClose={handleDialogClose}
        />
      )}
      {isArchiveDialogOpen && (
        <ArchiveLocationDialog
          open={isArchiveDialogOpen}
          onClose={handleArchiveDialogClose}
          apiCall={fetchAndUpdateLocationData}
        />
      )}
      {isDeleteLocationOpen && (
        <DeleteLocationDialog
          open={isDeleteLocationOpen}
          onClose={closeDeleteLocation}
        />
      )}
      {isDeleteDialogOpen && (
        <DeleteConfirmationDialog
          open={isDeleteDialogOpen}
          onClose={closeDeleteDialog}
          areaId={areaId ?? 0}
          areaName={areaName}
          apiCall={fetchAndUpdateLocationData}
        />
      )}
    </>
  );
}
