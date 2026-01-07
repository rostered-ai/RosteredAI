import {
  Menu,
  MenuItem,
  Button,
  Checkbox,
  Grid,
  Box,
  TextField,
  Tooltip,
} from '@mui/material';
import { useState, useEffect, MouseEvent, useMemo } from 'react';

import FilterCaret from '@/assets/FilterCaret.svg';
import SearchIcon from '@/assets/searchLocationIcon.svg';
import AreaSelector from '@/components/ui/StateSelectWithSearch/AreaSelector';
import { getUserAI } from '@/lib/auth';
import { getData } from '@/services/apiservices';

import { useCustomDateSelect } from '../../staff-components/reuseablestores';

import CustomDateSelect from './components/custom-date-filter';
import { Area } from './components/review-hours-table';
import CloseIcon from '@mui/icons-material/Close';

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

const FilterLeaveRequest: React.FC<FilterMenuProps> = ({
  selectedFilters,
  setSelectedFilters,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [customDialogOpen, setCustomDialogOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [currentFilter, setCurrentFilter] = useState<string | null>(null);
  const [areas, setAreas] = useState<Area[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<string[]>([]);
  const handleChangeArea = (newSelected: string[]) => {
    setSelectedFilters((prev) => ({
      ...prev,
      areaIds: newSelected,
    }));
    const newGrouped: any = {};

    newSelected.forEach((areaId) => {
      const areaDetail: any = areas.find(
        (a) => a.tenantAreaId.toString() === areaId.toString(),
      );
      if (areaDetail) {
        const locId = areaDetail.tenantLocationId;
        if (!newGrouped[locId]) newGrouped[locId] = [];
        newGrouped[locId].push(areaDetail);
      }
    });
  };

  const id = getUserAI();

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
  const handleHierarchicalChange = (hierarchicalNames: string[]) => {
    setSelectedFilters((prev) => ({
      ...prev,
      area: hierarchicalNames,
    }));
  };

  useEffect(() => {
    const fetchAreas = async () => {
      try {
        setLoading(true);
        const responseArea: any = await getData(
          'tenant',
          `/api/Tenant/get-area?TenantID=${id?.tenantId}`,
        );
        const responseLookup: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=28827F6B-3E6A-488B-89E1-D43B1DFD3128', //48
        );
        const format = responseLookup.map((item: any) => item.name);
        setLeaveTypes(['All Leave Type', ...format]);

        setAreas(responseArea);
        setLoading(false);
      } catch (error) {
        setLoading(false);
        console.error('Error fetching areas:', error);
      }
    };
    fetchAreas();
  }, []);

  const handleFilterToggle = (filterId: string, option: string) => {
    // Configuration for filter types
    const filterConfig = {
      leaveType: { allOption: 'All Leave Type' },
      area: { allOption: 'All Area' },
    };

    // Helper function to check if option is an "All" option
    const isAllOption = (option: string): boolean => {
      return (
        option.toLowerCase() === 'all leave type' ||
        option.toLowerCase() === 'all area'
      );
    };

    const getAllOption = (filterId: string): string => {
      return (
        filterConfig[filterId as keyof typeof filterConfig]?.allOption || ''
      );
    };

    const getAllAvailableOptions = (filterId: string): string[] => {
      if (filterId === 'leaveType') {
        return leaveTypes.filter((type) => type !== 'All Leave Type');
      } else if (filterId === 'area') {
        return areas
          .filter((area) => area.areaName !== 'All Area')
          .map((area) => `${area.locationName}>${area.areaName}`);
      }
      return [];
    };

    if (filterId === 'dateRange') {
      if (
        customDate?.startDate &&
        customDate?.endDate &&
        option !== 'Custom Date Range'
      ) {
        resetCustomDate();
      }

      setSelectedFilters((prev) => ({ ...prev, [filterId]: [option] }));

      if (option === 'Custom Date Range') {
        setCustomDialogOpen(true);
        return;
      }

      setAnchorEl(null);
      return;
    }

    if (isAllOption(option)) {
      const currentFilters = selectedFilters[filterId] || [];
      const allAvailableOptions = getAllAvailableOptions(filterId);

      if (currentFilters.includes(option)) {
        setSelectedFilters((prev) => ({ ...prev, [filterId]: [] }));
      } else {
        setSelectedFilters((prev) => ({
          ...prev,
          [filterId]: [option, ...allAvailableOptions],
        }));
      }
      return;
    }

    setSelectedFilters((prev): Record<string, string[]> => {
      const currentFilters = prev[filterId] || [];
      const allOption = getAllOption(filterId);
      const allAvailableOptions = getAllAvailableOptions(filterId);

      if (currentFilters.includes(option)) {
        const filteredOptions = currentFilters.filter(
          (item) => item !== option && item !== allOption, // Also remove "All" option
        );

        return {
          ...prev,
          [filterId]: filteredOptions,
        };
      }

      const withoutAllOptions = currentFilters.filter(
        (item) => !isAllOption(item),
      );

      const newFilters = [...withoutAllOptions, option];

      const allIndividualSelected = allAvailableOptions.every(
        (availableOption) => newFilters.includes(availableOption),
      );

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
    if (currentFilter === 'leaveType') {
      const matched = leaveTypes
        .map((type) => type)
        .filter((type) =>
          type.toLowerCase().includes(searchQuery.toLowerCase()),
        );
      const unmatched = leaveTypes
        .map((type) => type)
        .filter(
          (type) => !type.toLowerCase().includes(searchQuery.toLowerCase()),
        );

      return [...matched, ...unmatched];
    }
    if (currentFilter === 'area') {
      const matched = areas.filter(
        (area) => area.areaName.toLowerCase() === searchQuery.toLowerCase(),
      );
      const unmatched = areas.filter(
        (area) => area.areaName.toLowerCase() !== searchQuery.toLowerCase(),
      );

      return [...matched, ...unmatched];
    }
    return [];
  };

  const filterOptions = getFilterOptions().filter((option) =>
    currentFilter === 'dateRange'
      ? true
      : currentFilter === 'area'
        ? typeof option === 'object' && 'areaName' in option
          ? option.areaName.toLowerCase().includes(searchQuery.toLowerCase())
          : false
        : typeof option === 'string' &&
          option.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const getCheckedState = (
    currentFilter: any,
    selectedFilters: any,
    option: any,
  ) => {
    if (!currentFilter) return false;

    if (currentFilter === 'area') {
      const currentFilters = selectedFilters[currentFilter] || [];

      if (option.areaName === 'All Area') {
        return currentFilters.includes('All Area');
      }

      const optionValue = `${option.locationName}>${option.areaName}`;
      return currentFilters.includes(optionValue);
    }

    if (currentFilter === 'leaveType') {
      const currentFilters = selectedFilters[currentFilter] || [];
      return currentFilters.includes(option);
    }

    return selectedFilters[currentFilter]?.includes(option) || false;
  };
  return (
    <div className="table-filter-popup">
      <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <label className="form-label">Date Range</label>
            <button
              className="btn btn-white btn-input filter-selectbox"
              onClick={(event) => handleClick(event, 'dateRange')}
            >
              {selectedFilters.dateRange && selectedFilters.dateRange[0] ? (
                <>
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
                </>
              ) : (
                <span className="filter-default-option">Select Range</span>
              )}

              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>

        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <label className="form-label">Select Type of Leave</label>

            <button
              className="btn btn-white btn-input filter-selectbox"
              onClick={(event) => handleClick(event, 'leaveType')}
            >
              {selectedFilters.leaveType === undefined ||
              selectedFilters.leaveType.length === 0 ? (
                <span className="filter-default-option">
                  {' '}
                  Select Leave Type
                </span>
              ) : (
                <>
                  <div className="filter-selected-option-group">
                    <span className="filter-selected-option-title">
                      {selectedFilters?.leaveType?.map((leave) => (
                        <>{leave}, </>
                      ))}
                    </span>
                    <span className="filter-selected-option-count">{`${selectedFilters?.leaveType?.length} selected`}</span>
                  </div>
                  {/* <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      gap: '1px',
                    }}
                  >
                    <Box
                      sx={{
                        flex: 1,
                        overflow: 'hidden',
                        maxWidth: '75px',

                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontFamily: 'DM Sans',
                        color: '#222',
                        fontSize: 14,
                        fontWeight: 400,
                        display: 'flex',
                        gap: '1px',
                        flexWrap: 'nowrap',
                      }}
                    >
                      {selectedFilters?.repeats?.map((repeat) => (
                        <span>{repeat}, </span>
                      ))}
                    </Box>
                    <Box
                      sx={{
                        color: '#222',
                        fontSize: 12,
                        background: '#e6e9ed',
                        padding: '2px 8px',
                        borderRadius: '16px',
                        fontFamily: 'DM Sans',
                        fontWeight: 400,
                      }}
                    >
                      {`${selectedFilters?.repeats?.length} selected`}
                    </Box>
                  </Box> */}
                </>
              )}
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>
        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
          <div className="form-group">
            <label className="form-label">Select Area/Location</label>

            <AreaSelector
              allArea={areas}
              loading={loading}
              value={selectedFilters?.areaIds || []}
              onChange={handleChangeArea}
              onHierarchicalChange={handleHierarchicalChange}
            />
          </div>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            disableScrollLock
            disableAutoFocusItem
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
                maxHeight: '265px',
                overflowY: 'auto',
                '&::-webkit-scrollbar': {
                  width: '4px',
                },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: '#ccc',
                  borderRadius: '10px',
                },
                '&::-webkit-scrollbar-thumb:hover': {
                  backgroundColor: '#aaa',
                },
                scrollbarWidth: 'thin',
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
                      fontSize: '16px',
                      lineHeight: '13px',

                      '&::placeholder': {
                        fontSize: '13px',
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

            {filterOptions.map((option: any, index) => (
              <MenuItem
                key={index}
                onClick={() =>
                  handleFilterToggle(
                    currentFilter!,
                    currentFilter === 'area'
                      ? option.areaName === 'All Area'
                        ? option?.areaName
                        : `${option.locationName}>${option?.areaName}`
                      : option,
                  )
                }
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
                    checked={getCheckedState(
                      currentFilter,
                      selectedFilters,
                      option,
                    )}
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

                <span className="py-1">
                  {currentFilter === 'area' ? option.areaName : option}
                </span>
              </MenuItem>
            ))}
          </Menu>
        </Grid>
        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
          <button
            onClick={() => {
              setSelectedFilters({});
              resetCustomDate();
            }}
            className="reset-form-btn"
          >
            Reset Filter
          </button>
        </Grid>
      </Grid>
      <CustomDateSelect
        onClose={() => setCustomDialogOpen(false)}
        open={customDialogOpen}
      />
      {/* Reset Filters */}
    </div>
  );
};

export default FilterLeaveRequest;
