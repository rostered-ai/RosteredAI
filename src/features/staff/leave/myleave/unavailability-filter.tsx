import {
  Menu,
  MenuItem,
  Checkbox,
  Grid2 as Grid,
  Box,
  TextField,
} from '@mui/material';
import { useState, MouseEvent } from 'react';

import FilterCaret from '@/assets/FilterCaret.svg';
import SearchIcon from '@/assets/searchLocationIcon.svg';

import { useCustomDateSelect } from '@/features/auth/components/staff-components/reuseablestores';
import CustomDateSelect from '@/features/auth/components/time-attendance/leave-request/components/custom-date-filter';
import CloseIcon from '@mui/icons-material/Close';

interface FilterMenuProps {
  selectedFilters: Record<string, string[]>;
  setSelectedFilters: React.Dispatch<
    React.SetStateAction<Record<string, string[]>>
  >;
}

const statusOptions = [
  'All',
  'This Month',
  'Next Month',
  'Last Month',
  'Today',
  'Recent',
  'This Week',
  'Future',
  'Custom Date Range',
];

const FilterUnavailability: React.FC<FilterMenuProps> = ({
  selectedFilters,
  setSelectedFilters,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [currentFilter, setCurrentFilter] = useState<string | null>(null);
  const [customDialogOpen, setCustomDialogOpen] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const { customDate, resetCustomDate } = useCustomDateSelect();

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setSearchQuery(e.target.value);
  };
  const handleClose = () => {
    setAnchorEl(null);
    setSearchQuery('');
  };

  const handleClick = (
    event: MouseEvent<HTMLButtonElement>,
    filterId: string,
  ) => {
    setAnchorEl(event.currentTarget);
    setCurrentFilter(filterId);
    setSearchQuery('');
  };
  const LeaveTypes = [
    'All',
    'Once Off',
    'Weekly',
    'Repeat on Monday',
    'Repeat on Tuesday',
    'Repeat on Wednesday',
    'Repeat on Thursday',
    'Repeat on Friday',
    'Repeat on Saturday',
    'Repeat on Sunday',
  ];
  const Status = ['All', 'Pending', 'Approved', 'Declined'];
  const isAllOption = (option: string): boolean => {
    return option.toLowerCase() === 'all';
  };

  // Helper function to get all available options (excluding "All" option)
  const getAllAvailableOptions = (filterId: string): string[] => {
    if (filterId === 'repeats') {
      return LeaveTypes.filter((type) => type !== 'All');
    }
    if (filterId === 'status') {
      return Status.filter((status) => status !== 'All');
    }
    return [];
  };

  const handleFilterToggle = (filterId: string, option: string) => {
    // Handle date range filter
    if (filterId === 'dateRange') {
      if (
        customDate?.startDate &&
        customDate?.endDate &&
        option !== 'Custom Date Range'
      ) {
        resetCustomDate();
      }
      setSelectedFilters((prev) => ({
        ...prev,
        [filterId]: [option],
      }));
      if (option === 'Custom Date Range') {
        setCustomDialogOpen(true);
        return;
      }
      setAnchorEl(null);
      return;
    }

    // Handle "All" option for multi-select filters (repeats and status)
    if (isAllOption(option)) {
      const currentFilters = selectedFilters[filterId] || [];
      const allAvailableOptions = getAllAvailableOptions(filterId);

      // If "All" is currently selected, uncheck all
      if (currentFilters.includes(option)) {
        setSelectedFilters((prev) => ({ ...prev, [filterId]: [] }));
      } else {
        // If "All" is not selected, select all options including "All"
        setSelectedFilters((prev) => ({
          ...prev,
          [filterId]: [option, ...allAvailableOptions],
        }));
      }
      return;
    }

    // Handle multi-select filters (repeats and status)
    setSelectedFilters((prev): Record<string, string[]> => {
      const currentFilters = prev[filterId] || [];
      const allOption = 'All';
      const allAvailableOptions = getAllAvailableOptions(filterId);

      // If option is already selected, remove it
      if (currentFilters.includes(option)) {
        const filteredOptions = currentFilters.filter(
          (item) => item !== option && item !== allOption, // Also remove "All" option
        );

        return {
          ...prev,
          [filterId]: filteredOptions,
        };
      }

      // If adding new option
      const withoutAllOptions = currentFilters.filter(
        (item) => !isAllOption(item),
      );

      const newFilters = [...withoutAllOptions, option];

      // Check if all individual options are now selected
      const allIndividualSelected = allAvailableOptions.every(
        (availableOption) => newFilters.includes(availableOption),
      );

      // If all individual options are selected, also add "All" option
      if (allIndividualSelected && allAvailableOptions.length > 0) {
        return {
          ...prev,
          [filterId]: [allOption, ...newFilters],
        };
      }

      return {
        ...prev,
        [filterId]: newFilters,
      };
    });
  };

  const getFilterOptions = () => {
    if (currentFilter === 'dateRange') return statusOptions;
    if (currentFilter === 'status') {
      const matched = Status.map((status) => status).filter((status) =>
        status.toLowerCase().includes(searchQuery.toLowerCase()),
      );
      const unmatched = Status.map((status) => status).filter(
        (status) => !status.toLowerCase().includes(searchQuery.toLowerCase()),
      );

      return [...matched, ...unmatched]; // Show matched first, then unmatched
    }
    if (currentFilter === 'repeats') {
      const matched = LeaveTypes.map((type) => type).filter((type) =>
        type.toLowerCase().includes(searchQuery.toLowerCase()),
      );
      const unmatched = LeaveTypes.map((type) => type).filter(
        (type) => !type.toLowerCase().includes(searchQuery.toLowerCase()),
      );

      return [...matched, ...unmatched]; // Show matched first, then unmatched
    }

    return [];
  };

  const renderStatusContent = (selectedFilters: any) => {
    if (selectedFilters?.status?.includes('All')) {
      return (
        <span style={{ color: '#999', fontSize: '14px', fontWeight: 400 }}>
          All
        </span>
      );
    }

    if (!selectedFilters.status || selectedFilters.status.length === 0) {
      return (
        <span style={{ fontSize: '14px', fontWeight: 400 }}>Select Status</span>
      );
    }

    return (
      <div className="filter-selected-option-group">
        <span className="filter-selected-option-title">
          {selectedFilters?.status?.map((status: any) => <>{status}, </>)}
        </span>
        <span className="filter-selected-option-count">{`${selectedFilters?.status?.length} selected`}</span>
      </div>
    );
  };

  const filterOptions = getFilterOptions().filter((option) =>
    currentFilter === 'dateRange'
      ? true
      : option.toLowerCase().includes(searchQuery.toLowerCase()),
  );
  const maxVisibleItems = 4;

  return (
    <div className="table-filter-popup">
      <Grid container columnSpacing={{ xs: 1, sm: 2, md: 2 }}>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label className="form-label">Date Range</label>

            <button
              className="btn btn-white btn-input filter-selectbox"
              onClick={(event) => handleClick(event, 'dateRange')}
            >
              {selectedFilters.dateRange && selectedFilters.dateRange[0] ? (
                <span style={{ fontSize: '14px', fontWeight: 400 }}>
                  {selectedFilters.dateRange[0] === 'Custom Date Range' ? (
                    customDate?.startDate && customDate?.endDate ? (
                      <span className=" truncate !text-xs">
                        {customDate?.startDate.toLocaleDateString('en-GB')} -{' '}
                        {customDate?.endDate.toLocaleDateString('en-GB')}
                      </span>
                    ) : (
                      'Custom Date Range'
                    )
                  ) : (
                    selectedFilters.dateRange[0]
                  )}
                </span>
              ) : (
                <span
                  style={{ color: '#999', fontSize: '14px', fontWeight: 400 }}
                >
                  Select Range
                </span>
              )}

              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>{' '}
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label className="form-label">Status</label>

            <button
              className="btn btn-white btn-input filter-selectbox"
              onClick={(event) => handleClick(event, 'status')}
            >
              {selectedFilters.status &&
              selectedFilters.status.includes('All') ? (
                <span
                  style={{ color: '#999', fontSize: '14px', fontWeight: 400 }}
                >
                  All
                </span>
              ) : selectedFilters.status === undefined ||
                selectedFilters.status.length === 0 ? (
                <span className="filter-default-option"> Select Status</span>
              ) : (
                <>
                  <div className="filter-selected-option-group">
                    <span className="filter-selected-option-title">
                      {selectedFilters?.status?.map((leave) => <>{leave}, </>)}
                    </span>
                    <span className="filter-selected-option-count">{`${selectedFilters?.status?.length} selected`}</span>
                  </div>
                </>
              )}
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>{' '}
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group ">
            <label className="form-label">Repeats</label>

            <button
              className="btn btn-white btn-input filter-selectbox"
              onClick={(event) => handleClick(event, 'repeats')}
            >
              {selectedFilters.repeats &&
              selectedFilters.repeats[0] === 'All' ? (
                <span
                  style={{ color: '#999', fontSize: '14px', fontWeight: 400 }}
                >
                  All
                </span>
              ) : selectedFilters.repeats === undefined ||
                selectedFilters.repeats.length === 0 ? (
                <span
                  style={{ color: '#999', fontSize: '14px', fontWeight: 400 }}
                >
                  Select Repeats
                </span>
              ) : (
                <div className="filter-selected-option-group">
                  <span className="filter-selected-option-title">
                    {selectedFilters?.repeats?.map((repeat) => <>{repeat}, </>)}
                  </span>
                  <span className="filter-selected-option-count">{`${selectedFilters?.repeats?.length} selected`}</span>
                </div>
              )}
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
          disableAutoFocusItem
          disableScrollLock
          keepMounted
          MenuListProps={{
            disablePadding: true,
            onClick: (e) => e.stopPropagation(),
          }}
          sx={{
            '& .MuiPaper-root': {
              borderRadius: '12px',
              width: anchorEl ? `${anchorEl.offsetWidth}px` : 'auto',
              minWidth: anchorEl
                ? `${anchorEl.offsetWidth > 170 ? anchorEl.offsetWidth : 170}px`
                : 'auto',
              boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
              maxHeight: '300px',
              overflowY: 'auto',
              '&::-webkit-scrollbar': {
                width: '4px', // Set scrollbar width
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: '#ccc', // Set scrollbar thumb color
                borderRadius: '10px', // Make thumb rounded
              },
              '&::-webkit-scrollbar-thumb:hover': {
                backgroundColor: '#aaa', // Change color on hover
              },
              scrollbarWidth: 'thin', // For Firefox
            },
            '& .MuiMenu-list': {
              padding: '0',
            },
            marginTop: '8px',
          }}
          transitionDuration={0}
        >
          {currentFilter !== 'dateRange' && (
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
                          marginRight: '4px',
                        }}
                      />
                    ),
                    endAdornment: searchQuery ? (
                      <CloseIcon
                        sx={{ fontSize: 18, cursor: 'pointer' }}
                        onClick={() => {
                          setSearchQuery('');
                        }}
                      />
                    ) : null,
                  },
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '6px',
                    backgroundColor: '#FFFFFF',
                    border: 'none',
                    paddingLeft: '12px',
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
                    padding: '4px 4px',
                    fontSize: '16px', // Changed input font size to 16px
                    lineHeight: '13px',

                    '&::placeholder': {
                      fontSize: '13px', // Set placeholder font size to 16px
                    },
                  },
                  '& .MuiInputAdornment-root': {
                    marginRight: '4px',
                    height: '100%',
                    maxHeight: 'none',
                  },
                }}
              />
            </Box>
          )}

          {filterOptions.map((option) => (
            <MenuItem
              key={option}
              onClick={() => handleFilterToggle(currentFilter!, option)}
              sx={{
                py: 1.2,
                display: 'flex',
                alignItems: 'center',
                whiteSpace: 'normal',
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                gap: '8px',
                transition: '0.3s',
                backgroundColor: 'white',
                '&:hover': {
                  color: '#01ADEF',
                  backgroundColor: 'rgba(1, 173, 239, 0.1)',
                },
              }}
            >
              {currentFilter !== 'dateRange' && (
                <Checkbox
                  color="primary"
                  checked={
                    selectedFilters[currentFilter!]?.includes(option) || false
                  }
                  icon={
                    <img
                      src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                      alt="unchecked"
                      style={{ minWidth: '20px', minHeight: '20px' }}
                    />
                  }
                  checkedIcon={
                    <img
                      src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                      alt="checked"
                      style={{ minWidth: '20px', minHeight: '20px' }}
                    />
                  }
                />
              )}

              <span className="py-1">{option}</span>
            </MenuItem>
          ))}
        </Menu>
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
          <button
            onClick={() => setSelectedFilters({})}
            className="reset-form-btn"
          >
            Reset Filter
          </button>
        </Grid>
        <CustomDateSelect
          onClose={() => setCustomDialogOpen(false)}
          open={customDialogOpen}
        />
      </Grid>
    </div>
  );
};

export default FilterUnavailability;
