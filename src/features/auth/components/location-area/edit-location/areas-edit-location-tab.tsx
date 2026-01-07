/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import {
  Popover,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';

import DeleteIcon from '@/assets/deleteIcon.svg';
import EditIcon from '@/assets/EditIcon.svg';
import RedRound from '@/assets/RedRound.svg';
import YelowIcon from '@/assets/YellowIcon.svg';
import { Spinner } from '@/components/ui/spinner';
import { getUserAI } from '@/lib/auth';
import { getData } from '@/services/apiservices';
import { TenantAreas, TenantArea } from '@/types/api';
import { uerLocationDetails } from '@/features/auth/components/staff-components/reuseablestores';

import { useRefetchData } from '../../admin-components/admin-store';

import { AddAreaDialog } from './add-area-dialog';
import { DeleteConfirmationDialog } from './delete-confirmation-dialog';
import { StaffListSideDrawer } from './staff-list-side-drawer';
import ArchiveLocationDialog from './archive-location-dialog';
import EmptyData from '@/components/ui/empty-data/empty-data';

export function Areas({ notCondition }: Readonly<{ notCondition?: boolean }>) {
  const tenant = getUserAI();
  const { locationDetails } = uerLocationDetails();
  const [areaData, setAreaData] = useState<TenantAreas>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [staffSidebar, setStaffSidebar] = useState<boolean>(false);
  const [areaId, setAreaId] = useState<number>();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [extraTags, setExtraTags] = useState<any[]>([]);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState<boolean>(false);

  const [qualificationAnchorEl, setQualificationAnchorEl] =
    useState<null | HTMLElement>(null);
  const [selectedAreaQualifications, setSelectedAreaQualifications] =
    useState<any>(null);
  const [selectedArea, setSelectedArea] = useState<any>(null);
  const [modelType, setModelType] = useState<string>('add');
  const { refetchData } = useRefetchData();
  const handleCloseStaffSidebar = () => {
    setStaffSidebar(false);
  };
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const responseArea: any = await getData(
          'tenant',
          `/api/Tenant/get-area?TenantID=${tenant?.tenantId}`,
        );
        console.log('responseArea', responseArea);
        let relatedAreas = [];
        if (notCondition) {
          relatedAreas = responseArea.filter(
            (area: any) =>
              area.tenantLocationId !== locationDetails.tenantLocationId,
          );
        } else {
          relatedAreas = responseArea.filter(
            (area: any) => area.tenantLocationId,
          );
        }
        const modifyTagsColors = relatedAreas.map((value: any) => {
          const updateValues = value.addTagAndColors.split(',');
          const newValue = updateValues.map((value: any) => {
            return {
              color: value.split('-')[1],
              tag: [value.split('-')[0]],
            };
          });

          return {
            ...value,
            addTagAndColors: newValue,
          };
        });
        setAreaData(modifyTagsColors);
      } catch (err: any) {
        if (err?.response?.status === 404) {
          setAreaData([]);
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [refetchData, locationDetails]);

  const handleClick = (
    event: React.MouseEvent<HTMLDivElement>,
    tags: any[],
  ) => {
    setAnchorEl(event.currentTarget);
    setExtraTags(tags.slice(1));
  };

  const handleStaffClick = () => {
    setStaffSidebar(true);
  };
  const handleArchiveDialogClose = () => {
    setArchiveDialogOpen(false);
  };
  const handleQualificationClick = (
    event: React.MouseEvent<HTMLDivElement>,
    area: TenantArea,
  ) => {
    setQualificationAnchorEl(event.currentTarget);
    setSelectedAreaQualifications(area);
  };
  const handelEditArea = (area: TenantArea) => {
    setSelectedArea(area);
    setOpenDialog(true);
    setModelType('edit');
  };
  const opend = Boolean(anchorEl);
  const qualificationPopoverOpen = Boolean(qualificationAnchorEl);

  const renderTags = (tags: any) => {
    if (tags.length === 0) return null;

    if (tags.length === 1) {
      return (
        <div style={{ backgroundColor: tags[0].color }} className="badge">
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
            className="badge badge-light has-action"
            onClick={() => handleStaffClick()}
          >
            {staffNames.length - 1}+
          </div>
        </div>
      );
    }
  };

  const handleClose = () => {
    setAnchorEl(null);
    setExtraTags([]);
  };

  const handleQualificationClose = () => {
    setQualificationAnchorEl(null);
    setSelectedAreaQualifications(null);
  };

  const openDeleteDialog = (areaId: number) => {
    setAreaId(areaId);
    setIsDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
  };

  const handleDialogOpen = () => {
    setOpenDialog(true);
  };
  const handleDialogClose = () => {
    setSelectedArea(null);
    setOpenDialog(false);
    setModelType('add');
  };

  const renderContent = () => {
    if (loading) {
      <div className="flex h-full items-center justify-center">
        <Spinner />
      </div>;
    }
    if (areaData.length !== 0) {
      <div className="table-responsive area-location-table">
        <Table size="small" aria-label="a dense table">
          <TableHead>
            <TableRow>
              <TableCell>Area Name</TableCell>
              <TableCell>Staff</TableCell>
              <TableCell>Required Qualification</TableCell>
              <TableCell>Training Requirement</TableCell>
              <TableCell>Tags</TableCell>
              <TableCell align="right">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {areaData.map((area: TenantArea, index) => (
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
                  <div className="area-type-with-icon">
                    {area.areaColor ? (
                      <span
                        className="area-type-icon"
                        style={{ backgroundColor: `${area.areaColor}` }}
                      ></span>
                    ) : (
                      <span
                        className={`area-type-icon ${index % 2 ? 'warning' : 'danger'}`}
                      ></span>
                    )}
                    <span className="area-name">{area.areaName}</span>
                  </div>
                </TableCell>

                <TableCell>{renderStaffNames(area.staffNames)}</TableCell>

                <TableCell>
                  {
                    <div
                      onClick={(event) => handleQualificationClick(event, area)}
                      className="badge badge-light has-action"
                    >
                      {' '}
                      2+
                    </div>
                  }
                </TableCell>
                <TableCell>Rostred.ai Employee Training</TableCell>
                <TableCell>{renderTags(area.addTagAndColors)}</TableCell>
                <TableCell align="right" sx={{ fontFamily: 'DM Sans' }}>
                  <div className="area-location-table-action">
                    <button
                      onClick={() => handelEditArea(area)}
                      className="btn btn-outline-dark btn-small copy-btn"
                      style={{ marginRight: '10px' }}
                    >
                      <img src={EditIcon} alt="edit-icon" />
                    </button>
                    <button
                      className="btn btn-outline-danger btn-small copy-btn"
                      onClick={() => openDeleteDialog(area.tenantAreaId)}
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
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          PaperProps={{
            sx: {
              borderRadius: 2,
              boxShadow: 3,
              width: 380,
              p: 0,
            },
          }}
        >
          {selectedAreaQualifications && (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>
                    Required Qualifications
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>
                    Required Staff
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow
                  sx={{
                    backgroundColor: '#f5fcff',
                  }}
                >
                  <TableCell>
                    {selectedAreaQualifications.reqQualification}
                  </TableCell>
                  <TableCell>
                    <Typography
                      sx={{
                        fontWeight: 500,
                      }}
                    >
                      01/02
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          )}
        </Popover>
        <StaffListSideDrawer
          open={staffSidebar}
          onClose={handleCloseStaffSidebar}
        />
      </div>;
    }
    if (notCondition) {
      return '';
    }
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center">
          <EmptyData />
          <button
            className="btn btn-outline-primary btn-medium "
            onClick={handleDialogOpen}
          >
            <span className="text-lg leading-none mx-2">+</span>
            <span>Add Area</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {renderContent()}
      <DeleteConfirmationDialog
        open={isDeleteDialogOpen}
        onClose={closeDeleteDialog}
        areaId={areaId ?? 0}
      />
      {areaData.length !== 0 && (
        <button
          className="btn btn-outline-primary btn-small "
          onClick={handleDialogOpen}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M7.33594 7.33203V3.33203H8.66927V7.33203H12.6693V8.66536H8.66927V12.6654H7.33594V8.66536H3.33594V7.33203H7.33594Z"></path>
          </svg>
          <span>Add Area</span>
        </button>
      )}
      <AddAreaDialog
        modalType={modelType}
        selectedArea={selectedArea}
        open={openDialog}
        onClose={handleDialogClose}
      />
      <ArchiveLocationDialog
        open={archiveDialogOpen}
        onClose={handleArchiveDialogClose}
      />
    </>
  );
}
