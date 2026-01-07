import React from 'react';
import { Box, Button, Menu, MenuItem } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AddIcon from '@/assets/whiteAddIcon.svg';

export const TimesheetHeader = ({
  setAnchorEl,
  anchorEl,
}: TimesheetHeaderProps) => {
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  return (
    <Box
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      mb={3}
    >
      <Box className="page-title-text">
        <h3>Timesheets</h3>
      </Box>

      <Box display="flex" gap={1}>
        <Button
          className="btn btn-small"
          variant="outlined"
          startIcon={<MoreVertIcon />}
          sx={{
            color: 'black',
            backgroundColor: 'white',
            border: '1px solid #2F2F2F33 !important',
          }}
        >
          More Options
        </Button>
        <Button
          className="btn btn-primary btn-small"
          startIcon={<img src={AddIcon} alt="add" />}
          onClick={handleClick}
        >
          Add Missing Timesheet
        </Button>
      </Box>
      <Menu
        className="custom-dropdown"
        id="basic-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        MenuListProps={{
          'aria-labelledby': 'basic-button',
        }}
      >
        <MenuItem>Add Timesheet Manually</MenuItem>
        <MenuItem>Import Timesheet</MenuItem>
      </Menu>
    </Box>
  );
};
