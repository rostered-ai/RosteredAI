import { Menu, MenuItem } from '@mui/material';
import React, { useEffect, useState } from 'react';

import LocationSvg from '../../../../assets/sidebar-icons/locations.svg';
import userLogo from '../../../../assets/sidebar-icons/staff-management.svg';
import AddIcon from '../../../../assets/whiteAddIcon.svg';
import FilterCaret from '../../../../assets/WhiteFilterCaret.svg';

import LocationDashboard from './locationdashboard';
import { DrawerState } from './type';
import AddLocation from './updatedAddLocation/AddLocation';
import AddArea from './updatedAddArea/AddArea';
import EditArea from './updatedEditArea/EditArea';
import { useLocationDataFetcher } from '@/hooks/useLocationDataFetcher';
import { usePermissionContext } from '@/context/permission-context';

export const LocationAreaRoot = () => {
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

  const { fetchAndUpdateLocationData, allStaffOptions, allLocation } =
    useLocationDataFetcher();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const [openDrawer, setOpenDrawer] = useState<DrawerState>({
    locationDrawer: false,
    areaDrawer: false,
    editAreaDrawer: false,
  });
  const [selectedLocationId, setSelectedLocationId] = useState<any>();
  const [selectedArea, setSelectedArea] = useState<any>();

  useEffect(() => {
    fetchAndUpdateLocationData();
  }, []);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <>
      <div
        className="inner-page-title flex"
        style={{ backgroundColor: 'white' }}
      >
        <div className="page-title-text">
          <h3>Locations & Area</h3>
        </div>
        {(locationPermission.isManage || areaPermission.isManage) && (
          <div className="page-title-buttons">
            <button
              className="btn btn-primary btn-medium "
              onClick={handleClick}
            >
              <img src={AddIcon} alt="AddIcon" />
              Add
              <img src={FilterCaret} alt="FilterCaret" />
            </button>
            <Menu
              className="custom-dropdown"
              id="basic-menu"
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              MenuListProps={{
                'aria-labelledby': 'basic-button',
              }}
            >
              {locationPermission.isManage && (
                <MenuItem
                  onClick={() => {
                    handleClose();
                    setOpenDrawer((prev: DrawerState) => ({
                      ...prev,
                      locationDrawer: true,
                    }));
                  }}
                >
                  <img src={LocationSvg} alt="LocationSvg" />
                  <span>Location</span>
                </MenuItem>
              )}
              {areaPermission.isManage && (
                <MenuItem
                  onClick={() => {
                    setSelectedLocationId(null);
                    setOpenDrawer((prev: DrawerState) => ({
                      ...prev,
                      areaDrawer: true,
                    }));
                    handleClose();
                  }}
                >
                  <img src={userLogo} alt="userLogo" />
                  <span>Area</span>
                </MenuItem>
              )}
            </Menu>
          </div>
        )}
      </div>
      <div className="inner-page-container">
        <LocationDashboard
          openDrawer={openDrawer}
          setOpenDrawer={setOpenDrawer}
          setSelectedLocationId={setSelectedLocationId}
          selectedLocationId={selectedLocationId}
          setSelectedArea={setSelectedArea}
          selectedArea={selectedArea}
        />

        {openDrawer.locationDrawer && (
          <AddLocation
            openDrawer={openDrawer.locationDrawer}
            setOpenDrawer={setOpenDrawer}
          />
        )}

        {openDrawer.areaDrawer && (
          <AddArea
            openDrawer={openDrawer.areaDrawer}
            setOpenDrawer={setOpenDrawer}
            selectedLocationId={selectedLocationId}
            setSelectedLocationId={setSelectedLocationId}
            allStaffOptions={allStaffOptions}
            allLocation={allLocation}
          />
        )}

        {openDrawer.editAreaDrawer && (
          <EditArea
            openDrawer={openDrawer.editAreaDrawer}
            setOpenDrawer={setOpenDrawer}
            selectedLocationId={selectedLocationId}
            selectedArea={selectedArea}
          />
        )}
      </div>
    </>
  );
};
