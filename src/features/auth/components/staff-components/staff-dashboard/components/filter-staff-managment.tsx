import { Menu, MenuItem, Checkbox, Grid, Box, TextField } from '@mui/material';
import { useState, useEffect, MouseEvent } from 'react';
import { getData } from '@/services/apiservices';

import SearchIcon from '../../../../../../assets/SearchTagIcon.svg';
import { getUserAI } from '@/lib/auth';
import MultiSelectSearch from '@/components/ui/StateSelectWithSearch/MultiSelectSearch';

interface LookupOption {
  tblLookUpId: any;
  tblLookUpTypeId: any;
  name: string;
  status: number;
  createdBy: any;
  createdDate: string;
  modifiedBy: any | null;
  modifiedDate: string | null;
  locationName?: string | null;
  areaName?: string | null;
  tenantLocationId?: string | null;
  tenantAreaId?: string | null;
}

interface FilterMenuProps {
  selectedFilters: Record<string, string[]>;
  setSelectedFilters: React.Dispatch<
    React.SetStateAction<Record<string, string[]>>
  >;
  setIsLoaded: React.Dispatch<React.SetStateAction<boolean>>;
  isLoaded: boolean;
  lookupOptions: Record<string, LookupOption[]>;
  setLookupOptions: React.Dispatch<
    React.SetStateAction<Record<string, LookupOption[]>>
  >;
}

const filterConfig: {
  [key: string]: { label: string; lookUpTypeId?: string };
} = {
  locations: { label: 'Locations' },
  area: { label: 'Area' },
  awards: {
    label: 'Award Tags',
    lookUpTypeId: 'AB002808-A85E-440D-8E8B-4DC5233BE601',
  },
  permissions: {
    label: 'Permission',
    lookUpTypeId: 'AB002808-A85E-440D-8E8B-4DC5233BE601',
  },
  qualifications: {
    label: 'Qualification',
    lookUpTypeId: '6E3A4344-CDC5-4029-87AC-A5B6E393C6C7',
  },
  payGroup: {
    label: 'Pay Group',
    lookUpTypeId: '6E3A4344-CDC5-4029-87AC-A5B6E393C6C7',
  },
  position: {
    label: 'Positions',
    lookUpTypeId: 'AB002808-A85E-440D-8E8B-4DC5233BE601',
  },
  payrollId: { label: 'Payroll ID' },
};

const FilterStaffManagement: React.FC<FilterMenuProps> = ({
  selectedFilters,
  setSelectedFilters,
  setIsLoaded = () => {},
  isLoaded = false,
  lookupOptions,
  setLookupOptions = () => {},
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [currentFilter, setCurrentFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const id = getUserAI();

  const fetchLookupOptions = async () => {
    const options: Record<string, LookupOption[]> = {};

    for (const [key, config] of Object.entries(filterConfig)) {
      try {
        let response: LookupOption[] = [];

        switch (key) {
          case 'locations':
            response = await getData(
              'tenant',
              `/api/Tenant/get-location?TenantID=${id?.tenantId}`,
            );
            break;
          case 'area':
            response = await getData(
              'tenant',
              `/api/Tenant/get-area?TenantID=${id?.tenantId}`,
            );
            break;
          default:
            if (config.lookUpTypeId) {
              response = await getData(
                'staff',
                `/get-look-up?LookUpTypeId=${config.lookUpTypeId}`,
              );
            } else {
              // Skip invalid or 0 lookup
              options[key] = [];
              continue;
            }
        }

        options[key] = (response || []).sort((a, b) => {
          const labelA =
            key === 'locations'
              ? (a?.locationName ?? '')
              : key === 'area'
                ? (a?.areaName ?? '')
                : (a?.name ?? '');
          const labelB =
            key === 'locations'
              ? (b?.locationName ?? '')
              : key === 'area'
                ? (b?.areaName ?? '')
                : (b?.name ?? '');
          return labelA.localeCompare(labelB);
        });
      } catch (err) {
        console.error(`Error fetching ${key}:`, err);
        options[key] = [];
      }
    }

    setLookupOptions(options);
    setIsLoaded(true);
  };

  useEffect(() => {
    if (!isLoaded) fetchLookupOptions();
  }, [isLoaded]);

  const handleClick = (
    event: MouseEvent<HTMLButtonElement>,
    filterId: string,
  ) => {
    setAnchorEl(event.currentTarget);
    setCurrentFilter(filterId);
    setSearchQuery('');
  };

  const handleClose = () => {
    setAnchorEl(null);
    setCurrentFilter(null);
    setSearchQuery('');
  };

  const handleFilterToggle = (filterId: string, option: string) => {
    setSelectedFilters((prev): Record<string, string[]> => {
      const updatedFilters: Record<string, string[]> = { ...prev };
      if (updatedFilters[filterId]?.includes(option)) {
        updatedFilters[filterId] = updatedFilters[filterId].filter(
          (item) => item !== option,
        );
      } else {
        updatedFilters[filterId] = [
          ...(updatedFilters[filterId] || []),
          option,
        ];
      }
      return updatedFilters;
    });
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setSearchQuery(e.target.value);
  };

  const getFilterOptions = () => {
    if (currentFilter && lookupOptions[currentFilter]) {
      const options = lookupOptions[currentFilter].map((opt) => {
        if (currentFilter === 'locations') {
          return opt.locationName ?? '';
        } else if (currentFilter === 'area') {
          return opt.areaName ?? '';
        } else {
          return opt.name ?? '';
        }
      });

      const matched = options.filter((option) =>
        option.toLowerCase().includes(searchQuery.toLowerCase()),
      );
      const unmatched = options.filter(
        (option) => !option.toLowerCase().includes(searchQuery.toLowerCase()),
      );
      return [...matched, ...unmatched];
    }
    return [];
  };

  return (
    <div className="table-filter-popup">
      <Grid
        container
        // rowSpacing={1}
        columnSpacing={{ xs: 1.5, sm: 1.5, md: 1.5 }}
      >
        {Object.entries(filterConfig).map(([key, config]) => (
          <Grid item xs={12} sm={6} md={6} lg={6} xl={6} key={key}>
            <div className="form-group !mb-2">
              {/* <label className='form-label'>{config.label}</label> */}
              <MultiSelectSearch
                // disabled={loading}
                name={key}
                options={(lookupOptions[key] || []).map((opt) => ({
                  label:
                    key === 'locations'
                      ? (opt.locationName ?? '')
                      : key === 'area'
                        ? (opt.areaName ?? '')
                        : (opt.name ?? ''),
                  value:
                    key === 'locations'
                      ? (opt.tenantLocationId ?? '')
                      : key === 'area'
                        ? (opt.tenantAreaId ?? '')
                        : (opt.name ?? ''),
                }))}
                value={selectedFilters[key] || []}
                onChange={(selectedArr) => {
                  const uniqueArr = Array.isArray(selectedArr)
                    ? Array.from(new Set(selectedArr.filter(Boolean)))
                    : [];
                  setSelectedFilters((prev) => ({
                    ...prev,
                    [key]: uniqueArr,
                  }));
                }}
                searchConfig={{
                  placeholder: `Select ${filterConfig[key].label}`,
                  maxHeight: 250,
                  borderColor: '#222',
                  fontColor: '#222',
                  fontWeight: 500,
                  selectBoxHeight: '20px',
                  maxLength: 40,
                }}
              />
            </div>
          </Grid>
        ))}

        <Grid item xs={12}>
          <button
            className="reset-form-btn"
            onClick={() => setSelectedFilters({})}
          >
            Reset Filter
          </button>
        </Grid>
      </Grid>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        disableAutoFocusItem
        keepMounted
        MenuListProps={{
          disablePadding: true,
          onClick: (e) => e.stopPropagation(),
        }}
        sx={{
          '& .MuiPaper-root': {
            borderRadius: '12px',
            boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)', // Soft shadow
          },
        }}
      >
        {currentFilter && (
          <Box p={1} sx={{ borderBottom: '1px solid #E0E0E0' }}>
            <TextField
              fullWidth
              type="text"
              placeholder="Search"
              variant="outlined"
              size="small"
              value={searchQuery}
              onChange={handleSearchInputChange}
              onKeyDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              InputProps={{
                startAdornment: (
                  <img
                    src={SearchIcon}
                    alt="search"
                    style={{
                      width: '16px',
                      height: '16px',
                      marginRight: '8px',
                    }}
                  />
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '6px',
                  backgroundColor: '#FFFFFF',
                  border: 'none',
                  '& fieldset': {
                    border: 'none',
                  },
                  '&:hover fieldset': {
                    border: 'none',
                  },
                  '&.Mui-focused fieldset': {
                    border: 'none',
                  },
                },
                '& .MuiInputBase-input': {
                  padding: '5px 12px',
                  fontSize: '14px',
                },
              }}
            />
          </Box>
        )}

        {getFilterOptions().map((option) => (
          <MenuItem
            key={option}
            onClick={() => handleFilterToggle(currentFilter!, option)}
            sx={{
              py: 1.2,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: '0.3s',
              '&:hover': {
                color: '#01ADEF',
                backgroundColor: 'rgba(1, 173, 239, 0.1)',
              },
            }}
          >
            <Checkbox
              color="primary"
              checked={
                selectedFilters[currentFilter!]?.includes(option) || false
              }
              icon={
                <img
                  src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                  alt="unchecked"
                  style={{ width: 18, height: 18 }}
                />
              }
              checkedIcon={
                <img
                  src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                  alt="checked"
                  style={{ width: 18, height: 18 }}
                />
              }
            />
            {option}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
};

export default FilterStaffManagement;
