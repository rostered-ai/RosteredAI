import {
  Button,
  Grid,
  Popover,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import 'react-toastify/dist/ReactToastify.css';
import { toast } from 'react-toastify';

import RedRound from '@/assets/RedRound.svg';
import YelowIcon from '@/assets/YellowIcon.svg';
import { Spinner } from '@/components/ui/spinner';
import { useLocationDataFetcher } from '@/hooks/useLocationDataFetcher';
import { postData } from '@/services/apiservices';
import { TenantArea } from '@/types/api';
import { getRelativeColor } from '@/utils/utility';

import AddIcon from '../../../../assets/AddIcon.svg';
import copyIcon from '../../../../assets/copyIcon.svg';

// eslint-disable-next-line import/no-unresolved
import DeleteIcon from '../../../../assets/deleteIcon.svg';
import EditIcon from '../../../../assets/EditIcon.svg';
import { useLocationData } from '../admin-components/admin-store';
import { DrawerState } from '../location-area/type';
import AddArea from '../location-area/updatedAddArea/AddArea';
import EditArea from '../location-area/updatedEditArea/EditArea';
import {
  uerLocationDetails,
  useAPITrigger,
} from '../staff-components/reuseablestores';
import { getUserAI } from '@/lib/auth';

export const TenantRegistrationArea = ({
  handleBack,
  handleNext,
  finalLocations,
}: {
  handleBack: any;
  handleNext: any;
  finalLocations: any;
}) => {
  const { locationData } = useLocationData();
  const id = getUserAI();
  const { allStaffOptions, allLocation, fetchAndUpdateLocationData } =
    useLocationDataFetcher();

  const [loader] = useState(false);
  const [, setLoading] = useState(false);
  const { changeValueLocation } = uerLocationDetails();
  const { changeValue } = useAPITrigger();
  const [, setModalType] = useState('add');
  const [selectedArea, setSelectedArea] = useState<TenantArea | null>();
  const [allLocations, setAllLocations] = useState(locationData);
  const [, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [extraTags, setExtraTags] = useState<any[]>([]);
  const [qualificationAnchorEl, setQualificationAnchorEl] =
    useState<null | HTMLElement>(null);
  const [selectedAreaQualifications, setSelectedAreaQualifications] =
    useState<any>(null);
  const [selectedLocationId, setSelectedLocationId] = useState<any>();
  const [openDrawer, setOpenDrawer] = useState<DrawerState>({
    locationDrawer: false,
    areaDrawer: false,
    editAreaDrawer: false,
  });

  useEffect(() => {
    setAllLocations(locationData);
  }, [locationData]);

  useEffect(() => {
    // Fetch initial location data
    fetchAndUpdateLocationData();
  }, []);

  const handleDeleteArea = (id: any) => {
    setLoading(true);
    (async () => {
      try {
        const response = await postData(
          'tenant',
          `/api/Tenant/delete-tenant-area?TenantAreaID=${id}`,
          {},
        );

        changeValue((prev: any) => prev + 1);
        setLoading(false);
        await fetchAndUpdateLocationData();
        toast.success('The area has been deleted successfully.');
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    })();
  };

  // Define the type for location
  const handleCopy = async (location: any, index: number) => {
    const existingLocations = [...allLocations];

    // Count how many copies of this name already exist
    const duplicateCount = existingLocations.filter((loc) =>
      loc.locationName?.startsWith(location.locationName),
    ).length;

    // Generate new copy name
    let newName = `${location.locationName} - copy`;
    if (duplicateCount > 1) {
      newName = `${location.locationName} - copy ${duplicateCount - 1}`;
    }

    // Create duplicated location object
    const newLocation = {
      ...location,
      locationName: newName,
      tenantLocationId: '00000000-0000-0000-0000-000000000000',
    };

    // 🟢 Insert the copy right *below* the clicked one
    existingLocations.splice(index + 1, 0, newLocation);
    try {
      setLoading(true);

      await postData('tenant', `/api/Tenant/save-location`, {
        ...newLocation,
        tenantId: id?.tenantId,
        createdBy: id?.id,
        modifiedBy: id?.id,
      });

      setAllLocations(existingLocations);
      toast.success('Location duplicated successfully!');
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClick = (
    event: React.MouseEvent<HTMLDivElement>,
    tags: any[],
  ) => {
    setAnchorEl(event.currentTarget);
    setExtraTags(tags.slice(1));
  };
  const handleStaffClick = () => {
    console.log('hi');
  };
  const handleClose = () => {
    setAnchorEl(null);
    setExtraTags([]);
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
            className=" flex cursor-pointer items-center justify-center rounded-3xl bg-[#e5f8fb] px-4 py-2 text-primaryBlue underline"
            onClick={(event) => handleClick(event, tags)}
          >
            {tags.length > 2 ? 2 : tags.length > 1 ? 1 : 0}+
          </div>
        </div>
      );
    }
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
  const qualificationPopoverOpen = Boolean(qualificationAnchorEl);

  const renderStaffNames = (staffNames: string[]) => {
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
            className="flex cursor-pointer items-center justify-center rounded-3xl bg-[#e5f8fb] px-3 py-1 text-primaryBlue underline"
            onClick={() => handleStaffClick()}
          >
            {staffNames.length - 1}+
          </div>
        </div>
      );
    }
  };
  const handleDialogClose = () => {
    setSelectedArea(null);
    setOpen(false);
  };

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

  return loader ? (
    <Spinner className="m-auto" size="lg" />
  ) : allLocations.length === 0 ? (
    <span>No Location Data please add locations!</span>
  ) : (
    <div className="inner-form">
      <div className="form-container has-sticky-btn">
        <div className="inner-form-section">
          <h5>Add and Configure Areas for your Locations</h5>
          <p>
            Define specific areas within each business location to better
            organise your operations and streamline workforce management. Assign
            staff to relevant areas, ensuring accurate scheduling and reporting.
          </p>
          <div className="set-location-container form-group">
            {allLocations.map((area: any, index: any) => (
              <div key={index} className="set-location">
                <div className="tenant-location-innernames">
                  <div className="tenant-location-content">
                    <h5>{area.locationName}</h5>
                    <p>
                      {`${area.addressLine1}, ${area.addressLine2}, ${area.city}, ${area.state}, ${area.postalCode}`}
                    </p>
                  </div>
                  <div className="tenant-location-edit flex">
                    <button
                      className="btn btn-outline-warning btn-small copy-btn"
                      onClick={() => handleCopy(area, index)}
                    >
                      <img src={copyIcon} alt="copyIcon" />
                    </button>
                    <button
                      className="btn btn-outline-dark btn-small"
                      onClick={() => changeValueLocation(area)}
                    >
                      <img alt="EditIcon" src={EditIcon} />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
                <div className="add-location  md:p-1 lg:p-4">
                  {area.areas.length === 0 ? (
                    <div className="text-center">
                      <span className="add-location-title">
                        Add Business Areas
                      </span>
                    </div>
                  ) : (
                    <div className="table-responsive ">
                      <Table
                        size="small"
                        aria-label="a dense table"
                        style={{ padding: 0 }}
                      >
                        <TableHead>
                          <TableRow>
                            <TableCell>Area Name</TableCell>
                            {/* <TableCell>Staff</TableCell> */}
                            <TableCell>Qualification</TableCell>
                            {/* <TableCell>Training Requirement</TableCell> */}
                            <TableCell>Area Capacity</TableCell>
                            <TableCell>Tags</TableCell>
                            <TableCell align="right">Action</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {area.areas.map((item: TenantArea, index: number) => (
                            <TableRow
                              key={index}
                              sx={{
                                '&:last-child td, &:last-child th': {
                                  border: 0,
                                },
                                height: '40px',
                              }}
                            >
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  {item.areaColor ? (
                                    <div
                                      className="size-4 rounded-full border"
                                      style={{
                                        backgroundColor: item.areaColor,
                                        borderColor:
                                          getRelativeColor(item.areaColor) ||
                                          'transparent',
                                      }}
                                    />
                                  ) : (
                                    <img
                                      src={index % 2 ? YelowIcon : RedRound}
                                      alt="Round Icon"
                                      className="block size-4"
                                    />
                                  )}
                                  {item.areaName}
                                </div>
                              </TableCell>

                              {/* <TableCell>
                                {renderStaffNames(item.staffNames)}
                              </TableCell> */}

                              <TableCell>
                                {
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
                                }
                              </TableCell>
                              <TableCell>{item.areaCapacity}</TableCell>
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
                                <div>
                                  <button
                                    onClick={() => {
                                      setSelectedLocationId(
                                        item?.tenantLocationId,
                                      );
                                      setSelectedArea(item);
                                      setOpen(true);
                                      setModalType('edit');
                                      setOpenDrawer((prev: DrawerState) => ({
                                        ...prev,
                                        editAreaDrawer: true,
                                      }));
                                    }}
                                    className="btn btn-outline-dark btn-small copy-btn"
                                    style={{ marginRight: '10px' }}
                                  >
                                    <img src={EditIcon} alt="edit-icon" />
                                  </button>
                                  <button
                                    className="btn btn-outline-danger btn-small copy-btn"
                                    onClick={() =>
                                      handleDeleteArea(item?.tenantAreaId)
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

                      {/* <Table size="small" aria-label="a dense table">
                        <TableHead>
                          <TableRow>
                            <TableCell>Area Name</TableCell>
                            <TableCell>Qualification</TableCell>
                            <TableCell>Area Capacity</TableCell>
                            <TableCell>Tags</TableCell>
                            <TableCell className="text-right">Action</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {area.areas.map((value: any, index: any) => (
                            <TableRow key={index}>
                              <TableCell>{value.areaName}</TableCell>
                              <TableCell>{value.reqQualification}</TableCell>
                              <TableCell>{value.areaCapacity}</TableCell>
                              <TableCell>
                                {renderTags(value.addTagAndColors)}
                              </TableCell>
                              <TableCell
                                align="right"
                                sx={{ fontFamily: 'DM Sans' }}
                              >
                                <div>
                                  <button
                                    onClick={() => {
                                      setOpen(true);
                                      console.log(value);
                                      setSelectedArea(value);
                                      setModalType('edit');
                                    }}
                                    style={{
                                      height: '100%',
                                      padding: 10,
                                      background: 'white',
                                      boxShadow:
                                        '0px 24px 40px -8px rgba(1, 173, 239, 0.05)',
                                      borderRadius: 10,
                                      border: '1px #222222 solid',
                                      justifyContent: 'flex-start',
                                      alignItems: 'center',
                                      gap: 5,
                                      marginRight: '10px',
                                      display: 'inline-flex',
                                    }}
                                  >
                                    <img src={EditIcon} alt="edit-icon" />
                                  </button>
                                  <button
                                    style={{
                                      height: '100%',
                                      padding: 10,
                                      borderRadius: 10,
                                      border: '1px #FF6565 solid',
                                      justifyContent: 'center',
                                      alignItems: 'center',
                                      gap: 5,
                                      display: 'inline-flex',
                                    }}
                                    onClick={() =>
                                      handleDeleteArea(value.tenantAreaId)
                                    }
                                  >
                                    <img src={DeleteIcon} alt="delete-icon" />
                                  </button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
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
                            sx={{ marginTop: '5px' }}
                            slotProps={{
                              paper: {
                                sx: {
                                  borderRadius: '10px',
                                },
                              },
                            }}
                          >
                            <div
                              className={`grid grid-cols-2 gap-2 p-2 ${extraTags.length - 1 === 1 ? 'min-w-[50px] max-w-[200px]' : 'min-w-[50px] max-w-[200px]'}`}
                            >
                              {extraTags.map((tagObj, i) => (
                                <div
                                  key={i}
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
                        </TableBody>
                      </Table> */}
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
                        sx={{ marginTop: '5px' }}
                        slotProps={{
                          paper: {
                            sx: {
                              borderRadius: '10px',
                            },
                          },
                        }}
                      >
                        <div
                          className={`grid grid-cols-2 gap-2 p-2 ${extraTags.length - 1 === 1 ? 'min-w-[50px] max-w-[200px]' : 'min-w-[50px] max-w-[200px]'}`}
                        >
                          {extraTags.map((tagObj, i) => (
                            <div
                              key={i}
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
                            boxShadow: 3,
                            width: 380,
                            p: 0,
                          },
                        }}
                      >
                        {selectedAreaQualifications && renderQualifications()}
                      </Popover>
                    </div>
                  )}

                  <div className="text-center">
                    <button
                      className="btn btn-outline-primary btn-small"
                      onClick={() => {
                        setModalType('add');
                        setOpen(true);
                        setSelectedLocationId(area?.tenantLocationId);
                        setOpenDrawer((prev: DrawerState) => ({
                          ...prev,
                          areaDrawer: true,
                        }));
                      }}
                    >
                      <img src={AddIcon} alt="add-area" />
                      <span>Add Area</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="btn-column device-sticky-btn">
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
              <div className="btn-container btn-gap flex">
                <Button
                  className="btn btn-dark"
                  size="large"
                  variant="text"
                  onClick={handleBack}
                >
                  Back
                </Button>
                <Button
                  className="btn btn-primary"
                  size="large"
                  variant="text"
                  onClick={handleNext}
                >
                  Save & Next
                </Button>
              </div>
            </Grid>
          </Grid>
        </div>
      </div>
      {/* <TenantRegistrationAreaModal
        selectedArea={selectedArea}
        open={open}
        modalType={modalType}
        allLocations={allLocations}
        setOpen={setOpen}
      /> */}
      {/* <AddAreaDialog
        open={open}
        modalType={modalType}
        selectedArea={selectedArea}
        locationId={selectedLocationId}
        onClose={handleDialogClose}
      /> */}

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
  );
};
