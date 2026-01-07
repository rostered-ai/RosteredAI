import {
  Menu,
  MenuItem,
  Checkbox,
  Grid2 as Grid,
  Box,
  TextField,
} from '@mui/material';
import { useState, MouseEvent, useEffect } from 'react';
import FilterCaret from '@/assets/FilterCaret.svg';
import SearchIcon from '@/assets/searchLocationIcon.svg';
import CustomDateSelect from '@/features/auth/components/time-attendance/leave-request/components/custom-date-filter';
import CloseIcon from '@mui/icons-material/Close';
import { Area } from '../../time-attendance/leave-request/components/review-hours-table';
import AreaSelector from '@/components/ui/StateSelectWithSearch/AreaSelector';

interface FilterMenuProps {
  employeList: any[];
  areaList: any[];
  tagsList: any[];
  rolesList: any[];
  statusList: any[];
  contractTypeList: any[];
  selectedFilters: Record<string, string[]>;
  setSelectedFilters: React.Dispatch<
    React.SetStateAction<Record<string, string[]>>
  >;
}

const FilterContractList: React.FC<FilterMenuProps> = ({
  employeList,
  areaList,
  tagsList,
  rolesList,
  statusList,
  contractTypeList,
  selectedFilters,
  setSelectedFilters,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [currentFilter, setCurrentFilter] = useState<string | null>(null);
  const [customDialogOpen, setCustomDialogOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [employmentType, setEmploymentType] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [status, setStatus] = useState<string[]>([]);
  const [contractType, setContractType] = useState<string[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [tagList, setTagList] = useState<string[]>([]);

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

  const isAllOption = (option: string): boolean => {
    return option.toLowerCase() === 'all';
  };

  const getAllAvailableOptions = (filterId: string): string[] => {
    if (filterId === 'employement') {
      return employmentType.filter((type) => type !== 'All');
    }
    if (filterId === 'status') {
      return status.filter((stat) => stat !== 'All');
    }
    if (filterId === 'role') {
      return roles.filter((role) => role !== 'All');
    }
    if (filterId === 'contract') {
      return contractType.filter((contract) => contract !== 'All');
    }
    return [];
  };

  const handleFilterToggle = (filterId: string, option: string) => {
    if (filterId === 'tag') {
      setSelectedFilters((prev) => {
        const currentFilters = prev[filterId] || [];

        if (currentFilters.includes(option)) {
          return {
            ...prev,
            [filterId]: currentFilters.filter((item) => item !== option),
          };
        } else {
          return {
            ...prev,
            [filterId]: [...currentFilters, option],
          };
        }
      });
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
      const allOption = 'All';
      const allAvailableOptions = getAllAvailableOptions(filterId);

      if (currentFilters.includes(option)) {
        const filteredOptions = currentFilters.filter(
          (item) => item !== option && item !== allOption,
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

  const handleHierarchicalChange = (hierarchicalNames: string[]) => {
    setSelectedFilters((prev) => ({
      ...prev,
      area: hierarchicalNames,
    }));
  };

  const getFilterOptions = () => {
    if (currentFilter === 'employement') return employmentType;
    if (currentFilter === 'status') {
      const matched = status
        .map((status) => status)
        .filter((status) =>
          status.toLowerCase().includes(searchQuery.toLowerCase()),
        );
      const unmatched = status
        .map((status) => status)
        .filter(
          (status) => !status.toLowerCase().includes(searchQuery.toLowerCase()),
        );

      return [...matched, ...unmatched];
    }
    if (currentFilter === 'contract') {
      const matched = contractType
        .map((status) => status)
        .filter((status) =>
          status.toLowerCase().includes(searchQuery.toLowerCase()),
        );
      const unmatched = contractType
        .map((status) => status)
        .filter(
          (status) => !status.toLowerCase().includes(searchQuery.toLowerCase()),
        );

      return [...matched, ...unmatched];
    }
    if (currentFilter === 'role') {
      const matched = roles
        .map((status) => status)
        .filter((status) =>
          status.toLowerCase().includes(searchQuery.toLowerCase()),
        );
      const unmatched = roles
        .map((status) => status)
        .filter(
          (status) => !status.toLowerCase().includes(searchQuery.toLowerCase()),
        );

      return [...matched, ...unmatched];
    }
    if (currentFilter === 'tags') {
      const matched = tagList
        .map((type) => type)
        .filter((type) =>
          type.toLowerCase().includes(searchQuery.toLowerCase()),
        );
      const unmatched = tagList
        .map((type) => type)
        .filter(
          (type) => !type.toLowerCase().includes(searchQuery.toLowerCase()),
        );

      return [...matched, ...unmatched];
    }

    return [];
  };

  const formatLookup = (data: any) => {
    return data.map((item: any) => item.name);
  };

  const formatStatus = (data: any) => {
    return data.map((item: any) => item.statusName);
  };

  useEffect(() => {
    setLoading(true);
    setEmploymentType(['All', ...formatLookup(employeList)]);
    setAreas(areaList);
    setTagList(tagsList);
    setRoles(['All', ...formatLookup(rolesList)]);
    setStatus(['All', ...formatStatus(statusList)]);
    setContractType(['All', ...formatLookup(contractTypeList)]);
    setLoading(false);
  }, []);

  const renderFilterContent = (filterId: string, label: string) => {
    let filterData = selectedFilters[filterId];

    if (filterId !== 'tags' && filterData?.includes('All')) {
      return (
        <span style={{ color: '#222222', fontSize: '15px', fontWeight: 400 }}>
          All
        </span>
      );
    }

    if (filterId === 'tags' && filterData && filterData.length > 0) {
      let result = [...filterData];
      result = result.map((item) => item.split('-')[0]);
      filterData = result;
    }

    if (!filterData || filterData.length === 0) {
      return (
        <span style={{ color: '#999', fontSize: '15px', fontWeight: 400 }}>
          {label}
        </span>
      );
    }

    return (
      <div className="filter-selected-option-group">
        <span className="filter-selected-option-title">
          {filterData.map((item: string, index: number) => (
            <span key={index}>
              {item}
              {index < filterData.length - 1 ? ', ' : ''}
            </span>
          ))}
        </span>
        <span className="filter-selected-option-count">{`${filterData.length} selected`}</span>
      </div>
    );
  };

  const filterOptions = getFilterOptions().filter((option) =>
    option.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="table-filter-popup">
      <Grid container columnSpacing={{ xs: 1, sm: 2, md: 2 }}>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label htmlFor="employement" className="form-label">
              Employment Select
            </label>
            <button
              className="btn btn-white btn-input filter-selectbox"
              onClick={(event) => handleClick(event, 'employement')}
            >
              {renderFilterContent('employement', 'Select Employment')}
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label htmlFor="role" className="form-label">
              Select Role
            </label>
            <button
              className="btn btn-white btn-input filter-selectbox"
              onClick={(event) => handleClick(event, 'role')}
            >
              {renderFilterContent('role', 'Select Role')}
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label htmlFor="status" className="form-label">
              Select Status
            </label>
            <button
              className="btn btn-white btn-input filter-selectbox"
              onClick={(event) => handleClick(event, 'status')}
            >
              {renderFilterContent('status', 'Select Status')}
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label htmlFor="contract" className="form-label">
              Contract Type
            </label>
            <button
              className="btn btn-white btn-input filter-selectbox"
              onClick={(event) => handleClick(event, 'contract')}
            >
              {renderFilterContent('contract', 'Select Contract Type')}
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
          <div className="form-group">
            <label htmlFor="tag" className="form-label">
              Select Tag
            </label>
            <button
              className="btn btn-white btn-input filter-selectbox"
              onClick={(event) => handleClick(event, 'tags')}
            >
              {renderFilterContent('tags', 'Select Tag')}
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
          <div className="form-group">
            <label htmlFor="location-area" className="form-label">
              Location / Area
            </label>
            <AreaSelector
              placeholder="Location / Area"
              placeholderSearch="Search Location / Area"
              allArea={areas}
              loading={loading}
              value={selectedFilters?.areaIds || []}
              onChange={handleChangeArea}
              onHierarchicalChange={handleHierarchicalChange}
            />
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

              <span className="py-1">
                {' '}
                {currentFilter === 'tags' ? option.split('-')[0] : option}
              </span>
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

export default FilterContractList;
