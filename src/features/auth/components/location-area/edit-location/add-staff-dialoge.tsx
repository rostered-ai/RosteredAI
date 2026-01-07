/* eslint-disable import/no-unresolved */
/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Grid2 as Grid,
  InputAdornment,
  TextField,
  Checkbox,
  Select,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableSortLabel,
} from '@mui/material';
import React, { useEffect, useState } from 'react';

import { MuiDialog } from '@/components/ui/primary-mui-dialog';
import InfoTooltip from '@/components/ui/tooltip/tooltip';

import SortIcon from '../../../../../assets/sortIcon.svg';
import IconTooltip from '../../../../../assets/tooltipIcon.svg';

interface UserData {
  TenantID?: number;
  firstName: string;
  lastName: string;
  emailAddress: string;
  phone: string;
  tenantId: number;
  addTagAndColors: string;
}

interface AddUserDialogProps {
  open: boolean;
  onClose: () => void;
  userData?: UserData;
}

interface Tags {
  tag: string;
  color: string;
}

interface StaffItem {
  id: number;
  name: string;
  trainingRequirement: string;
  checked: boolean;
}

const AddStaffDialog: React.FC<AddUserDialogProps> = ({
  open,
  onClose,
  userData,
}) => {
  const [allvalue, setAllvalue] = useState<Tags[]>([]);
  const [staffList, setStaffList] = useState<StaffItem[]>([
    { id: 1, name: 'Mark John', trainingRequirement: '', checked: true },
    { id: 2, name: 'Courtney Henry', trainingRequirement: '', checked: false },
  ]);



  const handleTags = () => {
    const formattedString = allvalue
      .map((item) => `${item.tag}-${item.color}`)
      .join(',');

  };

  const handleStaffCheck = (id: number) => {
    setStaffList((prev) =>
      prev.map((staff) =>
        staff.id === id ? { ...staff, checked: !staff.checked } : staff,
      ),
    );
  };

  const handleTrainingChange = (id: number, value: string) => {
    setStaffList((prev) =>
      prev.map((staff) =>
        staff.id === id ? { ...staff, trainingRequirement: value } : staff,
      ),
    );
  };

  return (
    <MuiDialog
      title="Add Staff"
      open={open}
      onClose={onClose}
      actions={[
        { label: 'Cancel', onClick: onClose, variant: 'dark' },
        { label: 'Add Staff', onClick: handleTags, variant: 'primary' },
      ]}
    >
      <div className="form-container min-w-64 md:min-w-96">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 6, md: 12, lg: 12, xl: 12 }}>
            <div className="form-group">
              <label
                htmlFor="#tenantArea"
                style={{ display: 'block' }}
                className="form-label"
              >
                Staff
                <span style={{ color: 'red' }}>*</span>
                <InfoTooltip title="Enter Staff" />
              </label>
              <TextField
                disabled
                type="text"
                color="info"
                placeholder="Select Staff"
                size="small"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <img alt="micro" src={IconTooltip} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </div>
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <Table className="min-w-full overflow-hidden rounded-xl border-[#e4e4e4] bg-white">
              <TableHead>
                <TableRow style={{ background: '#F9FAFB' }}>
                  <TableCell />
                  <TableCell>Name</TableCell>
                  <TableSortLabel
                    IconComponent={() => <img src={SortIcon} alt="sort-icon" />}
                  ></TableSortLabel>
                  <TableCell>Training Requirement</TableCell>
                  <TableSortLabel
                    IconComponent={() => <img src={SortIcon} alt="sort-icon" />}
                  ></TableSortLabel>
                </TableRow>
              </TableHead>
              <TableBody>
                {staffList.map((staff) => (
                  <TableRow
                    key={staff.id}
                    style={{
                      backgroundColor: staff.checked
                        ? '#F1F9FF'
                        : 'transparent',
                    }}
                  >
                    <TableCell>
                      <Checkbox
                        checked={staff.checked}
                        onChange={() => handleStaffCheck(staff.id)}
                      />
                    </TableCell>
                    <TableCell>{staff.name}</TableCell>
                    <TableCell>
                      <Select
                        size="small"
                        value={staff.trainingRequirement}
                        onChange={(e) =>
                          handleTrainingChange(staff.id, e.target.value)
                        }
                        fullWidth
                        displayEmpty
                      >
                        <MenuItem value="">
                          <em>Select</em>
                        </MenuItem>
                        <MenuItem value="Requirement 1">Requirement 1</MenuItem>
                        <MenuItem value="Requirement 2">Requirement 2</MenuItem>
                        <MenuItem value="Requirement 3">Requirement 3</MenuItem>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Grid>
        </Grid>
      </div>
    </MuiDialog>
  );
};

export default AddStaffDialog;
