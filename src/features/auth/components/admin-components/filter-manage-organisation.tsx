import {
  Menu,
  MenuItem,
  Button,
  Checkbox,
  Grid2 as Grid,
  Box,
  TextField,
  Typography,
  FormHelperText,
} from '@mui/material';
import { useState, useEffect, MouseEvent } from 'react';

import { API_BASE_URL, getData } from '@/services/apiservices';

import DeleteTagIcon from '../../../../assets/DeleteTagIcons.svg';
import FilterCaret from '../../../../assets/FilterCaret.svg';
import SearchIcon from '../../../../assets/SearchTagIcon.svg';
interface StateType {
  tblLookUpId: number;
  tblLookUpTypeId: number;
  name: string;
  status: number;
  createdBy: number;
  createdDate: string;
  modifiedBy: number | null;
  modifiedDate: string | null;
}

interface FilterMenuProps {
  selectedFilters: Record<string, string[]>;
  setSelectedFilters: React.Dispatch<
    React.SetStateAction<Record<string, string[]>>
  >;
}

const statusOptions = ['Inactive', 'Active', 'Deleted', 'Onboarding'];

const FilterManageOrganisation: React.FC<FilterMenuProps> = ({
  selectedFilters,
  setSelectedFilters,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [currentFilter, setCurrentFilter] = useState<string | null>(null);
  const [states, setStates] = useState<StateType[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [minMaxError, setMinMaxError] = useState<string>('');
  useEffect(() => {
    (async () => {
      try {
        const responseLookup: StateType[] = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=E61B0F32-5234-4D03-9256-01F88E67AD7B', //3,
        );
        responseLookup.sort((a, b) => a.name.localeCompare(b.name));
        setStates(responseLookup);
      } catch (err: any) {
        if (err?.response?.status === 404) setStates([]);
        console.log(err);
      }
    })();

    (async () => {
      try {
        const responseTags: string[] = await getData(
          'tenant',
          `/get-tenant-tagandcolors`,
        );
        setTags(responseTags);
      } catch (err: any) {
        if (err?.response?.status === 404) setTags([]);
        console.log(err);
      }
    })();
  }, []);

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

  useEffect(() => {
    validateMinMax();
  }, [selectedFilters.minValue, selectedFilters.maxValue]);

  const validateMinMax = () => {
    const minValue = selectedFilters?.minValue?.[0]
      ? parseInt(selectedFilters.minValue[0])
      : null;
    const maxValue = selectedFilters?.maxValue?.[0]
      ? parseInt(selectedFilters.maxValue[0])
      : null;

    if (minValue !== null && maxValue !== null && minValue > maxValue) {
      setMinMaxError('Minimum value cannot be greater than maximum value');
    } else {
      setMinMaxError('');
    }
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setSearchQuery(e.target.value);
  };

  const getFilterOptions = () => {
    if (currentFilter === 'status') return statusOptions;
    if (currentFilter === 'states') {
      const matched = states
        .map((state) => state.name)
        .filter((state) =>
          state.toLowerCase().includes(searchQuery.toLowerCase()),
        );
      console.log('matched', matched);
      const unmatched = states
        .map((state) => state.name)
        .filter(
          (state) => !state.toLowerCase().includes(searchQuery.toLowerCase()),
        );

      return [...matched, ...unmatched];
    }
    if (currentFilter === 'tags') {
      const matched = tags.filter((tag) =>
        tag.toLowerCase().includes(searchQuery.toLowerCase()),
      );

      const unmatched = tags.filter(
        (tag) => !tag.toLowerCase().includes(searchQuery.toLowerCase()),
      );

      return [...matched, ...unmatched];
    }
    return [];
  };
  const removeTag = (filterId: string, tag: string, event: MouseEvent) => {
    event.stopPropagation();
    setSelectedFilters((prev) => ({
      ...prev,
      [filterId]: prev[filterId].filter((item) => item !== tag),
    }));
  };
  const filteredOptions = getFilterOptions().filter((option) =>
    currentFilter === 'status'
      ? true
      : option.toLowerCase().includes(searchQuery.toLowerCase()),
  );
  return (
    <Box>
      <Grid
        sx={{
          padding: '12px',
        }}
        container
        spacing={2}
      >
        <Grid size={{ xs: 12, sm: 6, md: 12, lg: 12, xl: 12 }}>
          <Button
            onClick={(event) => handleClick(event, 'status')}
            sx={{
              padding: '8px 15px',
              border: '1px solid black',
              borderRadius: '10px',
              display: 'flex',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <span>Select Status</span>
            <img src={FilterCaret} alt="filter-caret" />
          </Button>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 12, lg: 12, xl: 12 }}>
          <Button
            onClick={(event) => handleClick(event, 'states')}
            sx={{
              padding: '8px 15px',
              border: '1px solid black',
              borderRadius: '10px',
              display: 'flex',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <span>Select State Wise</span>
            <img src={FilterCaret} alt="filter-caret" />
          </Button>
        </Grid>

        <Typography
          sx={{ fontSize: '14px', fontWeight: '600', fontFamily: 'DM Sans' }}
        >
          Select Location Range
        </Typography>
        <div className="-mt-2 flex items-center justify-between gap-2">
          <div>
            <Typography sx={{ fontFamily: 'DM Sans', fontSize: '14px' }}>
              Min <span style={{ color: 'red' }}>*</span>
            </Typography>
            <TextField
              fullWidth
              type="number"
              placeholder="Enter Minimum Location"
              variant="outlined"
              size="small"
              value={selectedFilters?.minValue?.[0] || ''}
              error={!!minMaxError}
              onChange={(e) =>
                setSelectedFilters(
                  (prev): Record<string, string[]> => ({
                    ...prev,
                    minValue: [e.target.value],
                  }),
                )
              }
              sx={{
                '& .MuiInputBase-input::placeholder': {
                  fontSize: '0.75rem',
                  fontFamily: 'DM Sans',
                },
                '& .MuiOutlinedInput-root': {
                  borderRadius: '9px',
                },
              }}
            />
          </div>
          <Typography sx={{ marginTop: '1.5rem', fontFamily: 'DM Sans' }}>
            To
          </Typography>

          <div>
            <Typography sx={{ fontFamily: 'DM Sans', fontSize: '14px' }}>
              Max <span style={{ color: 'red' }}>*</span>
            </Typography>

            <TextField
              fullWidth
              type="number"
              placeholder="Enter Maximum Location"
              variant="outlined"
              size="small"
              value={selectedFilters?.maxValue?.[0] || ''}
              error={!!minMaxError}
              onChange={(e) =>
                setSelectedFilters(
                  (prev): Record<string, string[]> => ({
                    ...prev,
                    maxValue: [e.target.value],
                  }),
                )
              }
              sx={{
                '& .MuiInputBase-input::placeholder': {
                  fontSize: '0.75rem',
                  fontFamily: 'DM Sans',
                },
                '& .MuiOutlinedInput-root': {
                  borderRadius: '9px',
                },
              }}
            />
          </div>
        </div>
        {minMaxError && (
          <FormHelperText
            error
            sx={{ ml: 1, marginTop: '-10px', fontFamily: 'DM Sans' }}
          >
            {minMaxError}
          </FormHelperText>
        )}
        <Typography
          sx={{ fontSize: '14px', fontWeight: '600', fontFamily: 'DM Sans' }}
        >
          Select Tags
        </Typography>
        <Grid
          sx={{ marginTop: '-8px' }}
          size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}
        >
          <Button
            onClick={(event) => handleClick(event, 'tags')}
            sx={{
              padding: '8px 8px',
              border: '1px solid black',
              borderRadius: '10px',
              display: 'flex',
              // flexWrap: 'wrap',
              gap: '5px',
              justifyContent: 'space-between',
              // alignItems: 'center',
              width: '100%',
            }}
          >
            {selectedFilters.tags?.length > 0 && (
              <div
                className="flex max-h-20 flex-1 flex-wrap gap-2 overflow-y-auto"
                style={{
                  scrollbarWidth: 'thin',
                  msOverflowStyle: 'none',
                }}
              >
                {selectedFilters.tags.map((tag) => (
                  <div
                    key={tag}
                    style={{
                      backgroundColor: tag.split('-')[1],
                    }}
                    className="mx-1 flex items-center rounded-2xl p-2 text-xs text-black"
                  >
                    {tag.split('-')[0]}{' '}
                    <button
                      className="rounded-full bg-white p-1"
                      onClick={(e: any) =>
                        removeTag('tags', tag, e as React.MouseEvent)
                      }
                    >
                      <img className="size-3" src={DeleteTagIcon} alt="" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {(selectedFilters.tags?.length === 0 ||
              selectedFilters.tags?.length == undefined) && (
              <>
                <span>Select Tags</span>
                <img src={FilterCaret} alt="filter-caret" />
              </>
            )}

            {selectedFilters.tags?.length > 0 && (
              <img className="" src={SearchIcon} alt="Search Icon" />
            )}
          </Button>
        </Grid>
        <button
          onClick={() => setSelectedFilters({})}
          className="font-dm font-light text-[#01ADEF]"
        >
          Reset Filter
        </button>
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
            boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
            scrollbarWidth: 'thin',
            width: anchorEl ? `${anchorEl.offsetWidth}px` : 'auto',
            minWidth: anchorEl ? `${anchorEl.offsetWidth}px` : 'auto',
          },
          maxHeight: '400px',
        }}
      >
        {(currentFilter === 'states' || currentFilter === 'tags') && (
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
              slotProps={{
                input: {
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
                },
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
        {filteredOptions.length === 0 && currentFilter === 'tags' ? (
          <MenuItem disabled sx={{ opacity: 0.6, fontStyle: 'italic' }}>
            No roles found
          </MenuItem>
        ) : (
          filteredOptions.map((option) => (
            <MenuItem
              key={option}
              onClick={() => handleFilterToggle(currentFilter!, option)}
              sx={{
                py: 1.2,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: '0.3s',
                backgroundColor:
                  currentFilter === 'tags' ? option.split('-')[1] : 'white',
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
              {currentFilter === 'tags' ? option.split('-')[0] : option}
            </MenuItem>
          ))
        )}
      </Menu>
    </Box>
  );
};

export default FilterManageOrganisation;
