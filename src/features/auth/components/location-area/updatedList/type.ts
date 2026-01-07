import { TenantArea } from '@/types/api';
import { DrawerState } from '../type';

export interface LocationAreaListProps {
  locationData: any[];
  locationActions: any[];
  changeValueLocation: (location: any) => void;
  handleMenuOpen: (event: React.MouseEvent<HTMLElement>, id: string) => void;
  handleMenuClose: () => void;
  actionMenuAnchor: { [key: string]: HTMLElement | null };
  renderStaffNames: (staffNames: string[], area: TenantArea) => React.ReactNode;
  renderManagerNames: (
    managerNames: string[],
    area: TenantArea,
  ) => React.ReactNode;
  renderTags: (tags: any) => React.ReactNode;
  toggleOpen: (id: string) => void;
  handleQualificationClick: (
    event: React.MouseEvent<HTMLDivElement>,
    area: TenantArea,
  ) => void;
  qualificationAnchorEl: HTMLElement | null;
  qualificationPopoverOpen: boolean;
  handleQualificationClose: () => void;
  selectedAreaQualifications: any;
  renderQualifications: () => React.ReactNode;
  staffAnchorEl: HTMLElement | null;
  staffPopoverOpen: boolean;
  handleStaffClose: () => void;
  selectedAreaStaff: any;
  renderStaff: () => React.ReactNode;
  managerAnchorEl: HTMLElement | null;
  managerPopoverOpen: boolean;
  handleManagerClose: () => void;
  selectedAreaManagers: any;
  renderManagers: () => React.ReactNode;
  handleEditButtonClick: (row: any) => void;
  openDeleteDialog: (area: any, areaName: string) => void;
  extraTags: any[];
  opend: boolean;
  anchorEl: HTMLElement | null;
  handleClose: () => void;
  openDrawer: DrawerState;
  setOpenDrawer: React.Dispatch<React.SetStateAction<DrawerState>>;
  setSelectedLocationId: React.Dispatch<React.SetStateAction<any>>;
}

export interface TableAction {
  text: string;
  action: (row: any, mode: string) => void;
  mode: string;
}
