import {
  Menu,
  MenuItem,
  Button,
  Checkbox,
  Grid,
  Box,
  TextField,
  Typography,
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
  //   selectedFilters: Record<string, string[]>;
  //   setSelectedFilters: React.Dispatch<
  //     React.SetStateAction<Record<string, string[]>>
  //   >;
}

const statusOptions = ['Inactive', 'Active', 'Deleted', 'Onboarding'];

const LocationFilter: React.FC<FilterMenuProps> = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  //   const [currentFilter, setCurrentFilter] = useState<string | null>(null);
  //   const [states, setStates] = useState<StateType[]>([]);
  //   const [tags, setTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  useEffect(() => {
    (async () => {
      try {
        const responseLookup: StateType[] = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=E61B0F32-5234-4D03-9256-01F88E67AD7B', //3
        );
        // Sort states alphabetically by name
        responseLookup.sort((a, b) => a.name.localeCompare(b.name));
        // setStates(responseLookup);
      } catch (err: any) {
        if (err?.response?.status === 404)
          // setStates([]);
          console.log(err);
      }
    })();

    (async () => {
      try {
        const responseTags: string[] = await getData(
          'tenant',
          `/get-tenant-tagandcolors`,
        );
        // setTags(responseTags);
      } catch (err: any) {
        if (err?.response?.status === 404)
          // setTags([]);
          console.log(err);
      }
    })();
  }, []);

  const handleClick = (
    event: MouseEvent<HTMLButtonElement>,
    filterId: string,
  ) => {
    setAnchorEl(event.currentTarget);
    // setCurrentFilter(filterId);
    setSearchQuery('');
  };

  const handleClose = () => {
    setAnchorEl(null);
    // setCurrentFilter(null);
    setSearchQuery('');
  };

  //   const handleFilterToggle = (filterId: string, option: string) => {
  //     setSelectedFilters((prev): Record<string, string[]> => {
  //       const updatedFilters: Record<string, string[]> = { ...prev };

  //       if (updatedFilters[filterId]?.includes(option)) {
  //         updatedFilters[filterId] = updatedFilters[filterId].filter(
  //           (item) => item !== option,
  //         );
  //       } else {
  //         updatedFilters[filterId] = [
  //           ...(updatedFilters[filterId] || []),
  //           option,
  //         ];
  //       }

  //       return updatedFilters;
  //     });
  //   };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setSearchQuery(e.target.value);
  };

  //   const getFilterOptions = () => {
  //     if (currentFilter === 'status') return statusOptions;
  //     if (currentFilter === 'states') {
  //       const matched = states
  //         .map((state) => state.name)
  //         .filter((state) =>
  //           state.toLowerCase().includes(searchQuery.toLowerCase()),
  //         );
  //       console.log('matched', matched);
  //       const unmatched = states
  //         .map((state) => state.name)
  //         .filter(
  //           (state) => !state.toLowerCase().includes(searchQuery.toLowerCase()),
  //         );

  //       return [...matched, ...unmatched]; // Show matched first, then unmatched
  //     }
  //     if (currentFilter === 'tags') {
  //       const matched = tags.filter((tag) =>
  //         tag.toLowerCase().includes(searchQuery.toLowerCase()),
  //       );

  //       const unmatched = tags.filter(
  //         (tag) => !tag.toLowerCase().includes(searchQuery.toLowerCase()),
  //       );

  //       return [...matched, ...unmatched];
  //     }
  //     return [];
  //   };

  return (
    <Box
      sx={{
        padding: '12px',
      }}
    >
      <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <button
              className="btn btn-outline-dark btn-medium"
              style={{
                width: '100%',
                padding: '15px',
                justifyContent: 'space-between',
              }}
              // onClick={(event) => handleClick(event, 'status')}
            >
              <span>Select Areas</span>
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>

        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <button
              className="btn btn-outline-dark btn-medium"
              style={{
                width: '100%',
                padding: '15px',
                justifyContent: 'space-between',
              }}
              // onClick={(event) => handleClick(event, 'states')}
            >
              <span>Select Group Type</span>
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>
        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
          <div className="min-to-max-container">
            <label
              className="form-label min-to-max-title"
              htmlFor="number-of-staff"
            >
              Number of Staff
            </label>
            <div className="flex min-to-max">
              <div className="form-group">
                <label className="form-label" htmlFor="min-staff">
                  Min <span style={{ color: 'red' }}>*</span>
                </label>
                <TextField
                  id="min-staff"
                  fullWidth
                  type="number"
                  placeholder="Enter Minimum Staff"
                  variant="outlined"
                  size="small"
                  //   value={selectedFilters?.minValue?.[0] || ''}
                  //   onChange={(e) =>
                  //     setSelectedFilters(
                  //       (prev): Record<string, string[]> => ({
                  //         ...prev,
                  //         minValue: [e.target.value],
                  //       }),
                  //     )
                  //   }
                />
              </div>
              <span className="to">To</span>
              <div className="form-group">
                <label className="form-label" htmlFor="max-staff">
                  Max <span style={{ color: 'red' }}>*</span>
                </label>
                <TextField
                  id="max-staff"
                  fullWidth
                  type="number"
                  placeholder="Enter Maximum Staff"
                  variant="outlined"
                  size="small"
                  //   value={selectedFilters?.maxValue?.[0] || ''}
                  //   onChange={(e) =>
                  //     setSelectedFilters(
                  //       (prev): Record<string, string[]> => ({
                  //         ...prev,
                  //         maxValue: [e.target.value],
                  //       }),
                  //     )
                  //   }
                />
              </div>
            </div>
          </div>
        </Grid>
        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
          <div className="min-to-max-container">
            <label className="form-label min-to-max-title">
              Number of Managers
            </label>
            <div className="flex min-to-max">
              <div className="form-group">
                <label className="form-label" htmlFor="min-managers">
                  Min <span style={{ color: 'red' }}>*</span>
                </label>
                <TextField
                  id="min-managers"
                  fullWidth
                  type="number"
                  placeholder="Enter Minimum Managers "
                  variant="outlined"
                  size="small"
                  //   value={selectedFilters?.minValue?.[0] || ''}
                  //   onChange={(e) =>
                  //     setSelectedFilters(
                  //       (prev): Record<string, string[]> => ({
                  //         ...prev,
                  //         minValue: [e.target.value],
                  //       }),
                  //     )
                  //   }
                />
              </div>
              <span className="to">To</span>
              <div className="form-group">
                <label className="form-label" htmlFor="max-managers">
                  Max <span style={{ color: 'red' }}>*</span>
                </label>
                <TextField
                  id="max-managers"
                  fullWidth
                  type="number"
                  placeholder="Enter Maximum Managers "
                  variant="outlined"
                  size="small"
                  //   value={selectedFilters?.maxValue?.[0] || ''}
                  //   onChange={(e) =>
                  //     setSelectedFilters(
                  //       (prev): Record<string, string[]> => ({
                  //         ...prev,
                  //         maxValue: [e.target.value],
                  //       }),
                  //     )
                  //   }
                />
              </div>
            </div>
          </div>
        </Grid>
        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
          <div className="form-group">
            <button
              className="btn btn-outline-dark btn-medium"
              style={{
                width: '100%',
                padding: '15px',
                justifyContent: 'space-between',
              }}
              // onClick={(event) => handleClick(event, 'states')}
            >
              <span>Select Qualification</span>
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <button
              className="btn btn-outline-dark btn-medium"
              style={{
                width: '100%',
                padding: '15px',
                justifyContent: 'space-between',
              }}
              // onClick={(event) => handleClick(event, 'states')}
            >
              <span>Select City/State</span>
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <button
              className="btn btn-outline-dark btn-medium"
              style={{
                width: '100%',
                padding: '15px',
                justifyContent: 'space-between',
              }}
              // onClick={(event) => handleClick(event, 'states')}
            >
              <span>Date Added/Updated</span>
              <img src={FilterCaret} alt="filter-caret" />
            </button>
          </div>
        </Grid>
        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
          <div className="form-group">
            <div className="form-check">
              <label className="MuiFormControlLabel-root">
                <Checkbox
                  color="primary"
                  // checked={selectedFilters[currentFilter!]?.includes(option) || false}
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
                <span className="MuiFormControlLabel-label">Archived</span>
              </label>
            </div>
          </div>
        </Grid>
        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
          <button
            //   onClick={() => setSelectedFilters({})}
            className="reset-form-btn"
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

        {/* {getFilterOptions()
          .filter((option) =>
            currentFilter === 'status'
              ? true
              : option.toLowerCase().includes(searchQuery.toLowerCase()),
          )
          .map((option) => (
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
          ))} */}
      </Menu>
    </Box>
  );
};

export default LocationFilter;
