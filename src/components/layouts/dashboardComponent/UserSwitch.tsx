import { ChevronDown } from 'lucide-react';
import user from '@/assets/roleChanges.svg';
import {
  Popover,
  Slide,
  Box,
  Typography,
  Divider,
  List,
  ListItemButton,
  Button,
} from '@mui/material';
import { useState } from 'react';
import { usePermissionContext } from '@/context/permission-context';

const UserSwitch = () => {
  const { roles, activeRole, setActiveRole, activeRoleLabel } =
    usePermissionContext();

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  console.log('Roles available for switch:', activeRole);

  return (
    <>
      <Box display="flex" alignItems="center" gap={1} mr={3}>
        <Button
          onClick={(e) => setAnchorEl(e.currentTarget)}
          sx={{
            textTransform: 'none',
            borderRadius: '999px',
            backgroundColor: '#E6F7FD',
            color: '#01ADEF',
            px: 2,
            py: 1,
            fontWeight: 500,
            fontSize: '14px',
            minHeight: '36px',
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: '#D6F1FB',
              boxShadow: 'none',
            },
            '& .MuiButton-startIcon': {
              marginRight: '8px',
            },
            '& .MuiButton-endIcon': {
              marginLeft: '8px',
            },
          }}
          startIcon={
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                backgroundColor: '#D6F1FB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img src={user} alt="user" width={14} height={14} />
            </Box>
          }
          endIcon={
            <ChevronDown
              size={16}
              style={{
                transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: '200ms',
              }}
            />
          }
        >
          {activeRoleLabel || 'Select Role'}
        </Button>
      </Box>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Slide direction="down" in={open}>
          <Box width={220}>
            <Typography px={2} py={1} fontWeight={600}>
              Switch Role
            </Typography>
            <Divider />
            <List disablePadding>
              {roles.map((role) => (
                <ListItemButton
                  key={role.roleId}
                  selected={role.roleName === activeRole}
                  onClick={() => {
                    setActiveRole(role.roleName);
                    setAnchorEl(null);
                  }}
                >
                  {role.roleName}
                </ListItemButton>
              ))}
            </List>
          </Box>
        </Slide>
      </Popover>
    </>
  );
};

export default UserSwitch;
