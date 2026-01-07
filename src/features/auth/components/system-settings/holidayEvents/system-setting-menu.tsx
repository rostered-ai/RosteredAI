import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import SystemTableTitle from '@/components/ui/system-setting-table-title/system-setting-table-title';
import { Box, FormControl, Menu, MenuItem, TextField } from '@mui/material';

const SETTINGS_MENU_ITEM = [
  {
    label: 'Public Holiday',
    path: '/app/system-settings/public-holidays-events',
  },
  {
    label: 'Manage Permissions',
    path: '/app/system-settings/manage-permissions',
  },
];

interface SystemSettingMenuProps {
  title?: string;
}

const SystemSettingMenu = ({ title = '' }: SystemSettingMenuProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [settingsAnchor, setSettingsAnchor] = useState<null | HTMLElement>(
    null,
  );
  const [settingsSearch, setSettingsSearch] = useState('');
  const [selectedSetting, setSelectedSetting] = useState<string | null>(null);

  const handleSettingsClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setSettingsAnchor(event.currentTarget);
  };

  const handleSettingSelect = (item: { label: string; path: string }) => {
    setSelectedSetting(item.label);
    setSettingsAnchor(null);
    navigate(item.path);
  };

  useEffect(() => {
    const current = location.pathname.split('/').pop();

    const matched = SETTINGS_MENU_ITEM.find((item) => {
      const last = item.path.split('/').pop();
      return last === current;
    });

    if (matched) {
      setSelectedSetting(matched.label);
    }
  }, [location]);

  return (
    <SystemTableTitle title={title} className="mt-5 mb-[30px]">
      <div className="md:flex md:flex-col md:items-end block mt-1 md:mt-0">
        <p className="text-sm mb-1 w-full md:text-end text-start">
          Change Setting
        </p>
        <FormControl className="w-full">
          <button
            onClick={(event) => handleSettingsClick(event)}
            className="btn btn-white btn-medium"
          >
            {selectedSetting || 'Select Setting'}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="13"
              height="8"
              viewBox="0 0 13 8"
              fill="currentColor"
            >
              <path d="M6.36391 5.06061L11.3137 0.110886L12.7279 1.5251L6.36391 7.88911L0 1.5251L1.41421 0.110886L6.36391 5.06061Z" />
            </svg>
          </button>

          {/* SETTINGS MENU */}
          <Menu
            anchorEl={settingsAnchor}
            open={Boolean(settingsAnchor)}
            onClose={() => setSettingsAnchor(null)}
            disableAutoFocusItem
            keepMounted
            slotProps={{
              list: {
                disablePadding: true,
                onClick: (e: React.MouseEvent<HTMLUListElement>) =>
                  e.stopPropagation(),
              },
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            sx={{
              '& .MuiPaper-root': {
                borderRadius: '12px',
                maxWidth: '170px',
                boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
                maxHeight: '300px',
                overflowY: 'auto',
              },
              '& .MuiMenu-list': { padding: 0 },
            }}
          >
            {/* SEARCH BOX */}
            <Box p={1} sx={{ borderBottom: '1px solid #E0E0E0' }}>
              <TextField
                fullWidth
                type="text"
                placeholder="Search Settings"
                variant="outlined"
                size="small"
                value={settingsSearch}
                onChange={(e) => setSettingsSearch(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '6px',
                    backgroundColor: '#FFFFFF',
                    border: 'none',
                    paddingLeft: '12px',
                    '& fieldset': { border: 'none' },
                  },
                  '& .MuiInputBase-input': {
                    padding: '4px 4px',
                    fontSize: '14px',
                  },
                }}
              />
            </Box>

            {/* FILTERED SETTINGS LIST */}
            {SETTINGS_MENU_ITEM.filter((s) =>
              s.label.toLowerCase().includes(settingsSearch.toLowerCase()),
            ).map((item) => (
              <MenuItem
                key={item.path}
                onClick={() => handleSettingSelect(item)}
                sx={{
                  py: 1.2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: '0.3s',
                  backgroundColor: 'white',
                  '&:hover': {
                    color: '#01ADEF',
                    backgroundColor: 'rgba(1, 173, 239, 0.1)',
                  },
                }}
                selected={item.label === selectedSetting}
              >
                <span className="py-1">{item.label}</span>
              </MenuItem>
            ))}
          </Menu>
        </FormControl>
      </div>
    </SystemTableTitle>
  );
};

export default SystemSettingMenu;
