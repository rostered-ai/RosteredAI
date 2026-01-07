import React from 'react';
import { LocationAreaListProps, TableAction } from './type';
import { useNavigate } from 'react-router-dom';
import EditIcon from '../../../../../assets/EditIcon.svg';
import AddIcon from '../../../../../assets/AddIcon.svg';
import DeleteIcon from '../../../../../assets/deleteIcon.svg';
import {
  Menu,
  MenuItem,
  Popover,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import { TenantArea } from '@/types/api';
import { Areas } from '../edit-location/areas-edit-location-tab';
import { usePermissionContext } from '@/context/permission-context';

const LocationAreaList = ({
  locationData,
  locationActions,
  changeValueLocation,
  handleMenuOpen,
  handleMenuClose,
  actionMenuAnchor,
  renderStaffNames,
  renderManagerNames,
  renderTags,
  toggleOpen,
  handleQualificationClick,
  qualificationAnchorEl,
  qualificationPopoverOpen,
  handleQualificationClose,
  selectedAreaQualifications,
  renderQualifications,
  staffAnchorEl,
  staffPopoverOpen,
  handleStaffClose,
  selectedAreaStaff,
  renderStaff,
  managerAnchorEl,
  managerPopoverOpen,
  handleManagerClose,
  selectedAreaManagers,
  renderManagers,
  handleEditButtonClick,
  openDeleteDialog,
  extraTags,
  opend,
  anchorEl,
  handleClose,
  openDrawer,
  setOpenDrawer,
  setSelectedLocationId,
}: LocationAreaListProps) => {
  const navigate = useNavigate();
  const { hasPermission } = usePermissionContext();
  const locationPermission = {
    isView: hasPermission('LocationsAreas.LocationManagement', 'view'),
    isManage: hasPermission('LocationsAreas.LocationManagement', 'manage'),
    isDelete: hasPermission('LocationsAreas.LocationManagement', 'delete'),
  };
  const areaPermission = {
    isView: hasPermission('LocationsAreas.LocationsAreas', 'view'),
    isManage: hasPermission('LocationsAreas.LocationsAreas', 'manage'),
    isDelete: hasPermission('LocationsAreas.LocationsAreas', 'delete'),
  };

  return (
    <>
      {locationPermission.isView &&
        areaPermission.isView &&
        locationData.map((area: any, index: any) => (
          <div
            className="set-location"
            key={area.tenantLocationId || `location-${index}`}
          >
            <div className="tenant-location-innernames">
              <div className="tenant-location-content">
                <h5>{area.locationName}</h5>
                <p>
                  {`${area.addressLine1}, ${area.addressLine2}, ${area.city}, ${area.state}, ${area.postalCode}`}
                </p>
              </div>
              <div className="tenant-location-edit flex">
                {locationPermission.isManage && (
                  <button
                    className="btn btn-outline-dark btn-small"
                    onClick={() => {
                      changeValueLocation(area);
                      localStorage.setItem(
                        'selectedLocationId',
                        area.tenantLocationId,
                      );
                      navigate('/app/edit-location');
                    }}
                  >
                    <img alt="EditIcon" src={EditIcon} />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  onClick={(event) =>
                    handleMenuOpen(event, area.tenantLocationId)
                  }
                  className={`btn btn-small copy-btn btn-outline-${actionMenuAnchor[area.tenantLocationId] ? 'primary' : 'dark'}`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="38"
                    height="38"
                    viewBox="0 0 38 38"
                    fill="currentColor"
                  >
                    <path d="M19 13.6667C19.7363 13.6667 20.3333 13.0697 20.3333 12.3333C20.3333 11.597 19.7363 11 19 11C18.2636 11 17.6666 11.597 17.6666 12.3333C17.6666 13.0697 18.2636 13.6667 19 13.6667Z" />
                    <path d="M19 20.3334C19.7363 20.3334 20.3333 19.7365 20.3333 19.0001C20.3333 18.2637 19.7363 17.6667 19 17.6667C18.2636 17.6667 17.6666 18.2637 17.6666 19.0001C17.6666 19.7365 18.2636 20.3334 19 20.3334Z" />
                    <path d="M19 26.9999C19.7363 26.9999 20.3333 26.403 20.3333 25.6666C20.3333 24.9302 19.7363 24.3333 19 24.3333C18.2636 24.3333 17.6666 24.9302 17.6666 25.6666C17.6666 26.403 18.2636 26.9999 19 26.9999Z" />
                  </svg>
                </button>

                <Menu
                  anchorEl={actionMenuAnchor[area.tenantLocationId]}
                  open={Boolean(actionMenuAnchor[area.tenantLocationId])}
                  onClose={handleMenuClose}
                  MenuListProps={{
                    'aria-labelledby': 'basic-button',
                  }}
                  sx={{
                    '& .MuiPaper-root': {
                      width: '160px',
                      borderRadius: '12px',
                      boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)', // Soft shadow
                    },
                  }}
                >
                  {locationActions.map((item: TableAction, index) => {
                    const normalizedKey = item.text
                      .split(/\s+/)
                      .join('-')
                      .toLowerCase();
                    return (
                      <MenuItem
                        key={`${item.mode}-${normalizedKey}`}
                        onClick={() => {
                          item.action(area, item.mode);
                          handleMenuClose();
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
                        <span className="py-1">{item.text}</span>
                      </MenuItem>
                    );
                  })}
                </Menu>
                {areaPermission.isView && (
                  <button
                    className={`btn  btn-small copy-btn btn-dropdown ${area.open ? 'btn-dark' : 'btn-primary'}`}
                    onClick={() => toggleOpen(index)}
                  >
                    {area.open ? (
                      <svg
                        width="12"
                        height="6"
                        viewBox="0 0 12 6"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M0.920934 1.04342L1.74577 0.220337L6.00002 4.47225L10.2543 0.220337L11.0791 1.04575L6.82485 5.29534C6.60607 5.51405 6.30938 5.63692 6.00002 5.63692C5.69066 5.63692 5.39397 5.51405 5.17518 5.29534L0.920934 1.04342Z"
                          fill="currentColor"
                        />
                      </svg>
                    ) : (
                      <svg
                        width="7"
                        height="12"
                        viewBox="0 0 7 12"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M1.61483 11.0791L0.791748 10.2542L5.04367 5.99998L0.791748 1.74573L1.61716 0.920898L5.86675 5.17515C6.08546 5.39393 6.20833 5.69062 6.20833 5.99998C6.20833 6.30934 6.08546 6.60603 5.86675 6.82482L1.61483 11.0791Z"
                          fill="currentColor"
                        />
                      </svg>
                    )}
                  </button>
                )}
              </div>
            </div>
            {areaPermission.isView && area.open && (
              <React.Fragment>
                <div className="add-location">
                  {area.areas.length === 0 ? (
                    <span>Add Business Areas</span>
                  ) : (
                    <div className="table-responsive">
                      <Table
                        size="small"
                        aria-label="a dense table"
                        className="add-location-table"
                      >
                        <TableHead>
                          <TableRow>
                            <TableCell>Area Name</TableCell>
                            <TableCell align="center">Group</TableCell>
                            <TableCell>Staff</TableCell>
                            <TableCell>Managers</TableCell>
                            <TableCell>Required Qualification</TableCell>
                            {/* <TableCell>Qualification</TableCell> */}
                            <TableCell>Tags</TableCell>
                            <TableCell align="right">Action</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {area.areas.map((item: TenantArea, index: number) => (
                            <TableRow
                              key={item.tenantAreaId || `area-${index}`}
                            >
                              <TableCell>
                                <div className="flex flex-wrap items-center">
                                  {item.areaColor ? (
                                    <span
                                      className={`area-type-icon`}
                                      style={{
                                        // backgroundColor: `${item.areaColor}33`,
                                        backgroundColor: `${item.areaColor}`,
                                        border: `2px solid ${item.areaColor}`,
                                      }}
                                    ></span>
                                  ) : (
                                    <span
                                      className={`area-type-icon ${index % 2 ? 'warning' : 'danger'}`}
                                    ></span>
                                  )}
                                  <span className="area-name">
                                    {item.areaName}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell align="center">-</TableCell>
                              <TableCell>
                                {renderStaffNames(item.staffNames, item)}
                              </TableCell>
                              <TableCell>
                                {renderManagerNames(item.managerNames, item)}
                              </TableCell>
                              <TableCell>
                                <div className="flex">
                                  {!item.selectedQualifications ||
                                  item.selectedQualifications.length === 0 ? (
                                    <span>-</span>
                                  ) : (
                                    <>
                                      {item.selectedQualifications.length ===
                                      1 ? (
                                        <span>
                                          {
                                            item.selectedQualifications[0]
                                              ?.reqQualification
                                          }
                                        </span>
                                      ) : (
                                        <div className="flex items-center gap-2">
                                          {/* Display the first qualification */}
                                          <span>
                                            {
                                              item.selectedQualifications[0]
                                                ?.reqQualification
                                            }
                                          </span>
                                          <div
                                            onClick={(event) =>
                                              handleQualificationClick(
                                                event,
                                                item,
                                              )
                                            }
                                            className="badge badge-light has-action"
                                          >
                                            {' '}
                                            {item.selectedQualifications
                                              .length - 1}
                                            +
                                          </div>
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                              </TableCell>
                              {/* <TableCell>
                                    Rostred.ai Employee Training
                                  </TableCell> */}
                              <TableCell>
                                {renderTags(item.addTagAndColors)}
                              </TableCell>
                              <TableCell
                                align="right"
                                sx={{ fontFamily: 'DM Sans' }}
                              >
                                <div
                                  style={{
                                    width:
                                      'calc((var(--small-btn-height) * 2) + 10px)',
                                    marginLeft: 'auto',
                                  }}
                                >
                                  <button
                                    onClick={() => handleEditButtonClick(item)}
                                    className="btn btn-outline-dark btn-small copy-btn"
                                    style={{ marginRight: '10px' }}
                                  >
                                    <img src={EditIcon} alt="edit-icon" />
                                  </button>
                                  <button
                                    className="btn btn-outline-danger btn-small copy-btn"
                                    onClick={() =>
                                      openDeleteDialog(
                                        item.tenantAreaId,
                                        item.areaName,
                                      )
                                    }
                                  >
                                    <img src={DeleteIcon} alt="delete-icon" />
                                  </button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <Popover
                        open={opend}
                        anchorEl={anchorEl}
                        onClose={handleClose}
                        anchorOrigin={{
                          vertical: 'bottom',
                          horizontal: 'center',
                        }}
                        transformOrigin={{
                          vertical: 'top',
                          horizontal: 'center',
                        }}
                      >
                        <div
                          className={`grid grid-cols-2 gap-2 p-2 ${extraTags.length - 1 === 1 ? 'min-w-[50px] max-w-[200px]' : 'min-w-[50px] max-w-[200px]'}`}
                        >
                          {extraTags.map((tagObj, i) => (
                            <div
                              key={`tag-${tagObj.tag[0]}-${i}`}
                              style={{
                                backgroundColor: tagObj.color,
                              }}
                              className="w-fit rounded-3xl px-4 py-2 text-center"
                            >
                              {tagObj.tag[0]}
                            </div>
                          ))}
                        </div>
                      </Popover>
                      <Popover
                        open={qualificationPopoverOpen}
                        anchorEl={qualificationAnchorEl}
                        onClose={handleQualificationClose}
                        anchorOrigin={{
                          vertical: 'bottom',
                          horizontal: 'left',
                        }}
                        PaperProps={{
                          sx: {
                            borderRadius: 2,
                            boxShadow: '0px 0px 14px rgba(0, 0, 0, 0.35)',
                            width: 380,
                            p: 0,
                          },
                        }}
                      >
                        {selectedAreaQualifications && renderQualifications()}
                      </Popover>
                      <Popover
                        open={staffPopoverOpen}
                        anchorEl={staffAnchorEl}
                        onClose={handleStaffClose}
                        anchorOrigin={{
                          vertical: 'bottom',
                          horizontal: 'left',
                        }}
                        PaperProps={{
                          sx: {
                            borderRadius: 2,
                            boxShadow: '0px 0px 14px rgba(0, 0, 0, 0.35)',
                            width: 300,
                            p: 0,
                          },
                        }}
                      >
                        {selectedAreaStaff && renderStaff()}
                      </Popover>
                      <Popover
                        open={managerPopoverOpen}
                        anchorEl={managerAnchorEl}
                        onClose={handleManagerClose}
                        anchorOrigin={{
                          vertical: 'bottom',
                          horizontal: 'left',
                        }}
                        PaperProps={{
                          sx: {
                            borderRadius: 2,
                            boxShadow: '0px 0px 14px rgba(0, 0, 0, 0.35)',
                            width: 300,
                            p: 0,
                          },
                        }}
                      >
                        {selectedAreaManagers && renderManagers()}
                      </Popover>
                    </div>
                  )}
                  <div className="text-center">
                    <button
                      className="btn btn-outline-primary btn-small"
                      onClick={() => {
                        console.log(
                          'Add Area clicked, openDrawer:',
                          openDrawer,
                          'area:',
                          area,
                        );
                        setOpenDrawer((prev: any) => ({
                          ...prev,
                          areaDrawer: true,
                        }));
                        setSelectedLocationId(area?.tenantLocationId);
                      }}
                    >
                      <img src={AddIcon} alt="add-area" />
                      <span>Add Area</span>
                    </button>
                  </div>
                </div>
              </React.Fragment>
            )}
          </div>
        ))}
      {areaPermission.isView && !locationPermission.isView && (
        <Areas notCondition={true} />
      )}
    </>
  );
};

export default LocationAreaList;
