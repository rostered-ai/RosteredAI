import {
  MenuItem,
  FormControl,

  TextField,
  Menu,
  Box,
  Grid
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';

import backgroundimage from '@/assets/inner-header-pattern.png';

import SearchIcon from '@/assets/searchLocationIcon.svg';
import { uerLocationDetails } from '@/features/auth/components/staff-components/reuseablestores';
import { getUserAI } from '@/lib/auth';
import { getData } from '@/services/apiservices';

import LocationSidebar from '../ui/location-sidebar/location-sidebar';

export function LocationLayout({ children }: { children: React.ReactNode }) {
  const [locations, setLocations] = useState<any[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const { locationDetails, changeValueLocation } = uerLocationDetails();
  const [selectedLocationName, setSelectedLocatioName] = useState<string>(
    locationDetails?.locationName ?? locations[0]?.locationName,
  );
  const [selectedLocationId, setSelectedLocationId] = useState<number>(
    locationDetails?.locationId ?? locations[0]?.locationId,
  );
  const user = getUserAI();

  useEffect(() => {
    if (locationDetails?.locationName) {
      setSelectedLocatioName(locationDetails.locationName);
    }
  }, [locationDetails]);

  useEffect(() => {
    (async () => {
      try {
        const responseLocation: any = await getData(
          'tenant',
          `/api/Tenant/get-location?TenantID=${user?.tenantId}`,
        );
        const activeLocations = responseLocation.filter(
          (location: any) => !location.isArchived,
        );
        setLocations(activeLocations || []);
      } catch (err: any) {
        console.error('Error fetching locations:', err);
      }
    })();
  }, []);

  const handleLocationChange = (open: any) => {
    localStorage.setItem('selectedLocationId', open.tenantLocationId);
    changeValueLocation(open);
    setSelectedLocatioName(open.locationName);
    setAnchorEl(null);
  };
  console.log(selectedLocationId, 'selectedLocation');
  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setSearchQuery(e.target.value);
  };
  const handleClose = () => {
    setAnchorEl(null);
    setSearchQuery('');
  };
  const handleLocationClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const words = (locationDetails?.locationName ? locationDetails?.locationName : 'Albert Street PS TheirCare').trim().split(' ');
  const firstTwo = words.slice(0, 2);
  const initialLetters = firstTwo.map((word: string) => word[0]?.toUpperCase() || '').join('');

  /* For UI */
  const [isActive, setIsActive] = useState(false);
  const toggleClass = () => {
    setIsActive(prev => !prev);
  };
  /* For UI */

  return (
    <div className='inner-page-container inner-page-container-padding'>
      <div className="details-header-breadcrumb breadcrumb-sticky">
        <ul className="breadcrumb pt-[20px]">
          <li>
            <NavLink
              to={'/app/location-area'}
              className=""
            >
              Locations & Area
            </NavLink>
          </li>
          <li className="selected">
            {locationDetails?.locationName
              ? locationDetails?.locationName
              : 'Albert Street PS TheirCare'}
          </li>
        </ul>
        <div className="details-header">
          <img src={backgroundimage} alt="" className="details-header-pattern" />
          <div className="inner-details">
            <div className="inner-details-img">
              <span>{initialLetters}</span>
            </div>
            <div className="inner-details-title-container">
              <h1 className="inner-details-title">
                {locationDetails?.locationName
                  ? locationDetails?.locationName
                  : 'Albert Street PS TheirCare'}
              </h1>
              <p className='inner-details-subtitle'>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M7.97591 16.0055L7.51119 15.6072C6.87053 15.0707 1.27657 10.2396 1.27657 6.70569C1.27657 3.00575 4.27597 0.00634766 7.97591 0.00634766C11.6758 0.00634766 14.6753 3.00575 14.6753 6.70569C14.6753 10.2396 9.08128 15.0708 8.44328 15.6098L7.97591 16.0055ZM7.97591 1.45494C5.07738 1.45822 2.72847 3.80713 2.72519 6.70566C2.72519 8.92572 6.16682 12.4722 7.97591 14.0954C9.78503 12.4716 13.2266 8.92304 13.2266 6.70566C13.2233 3.80713 10.8745 1.45825 7.97591 1.45494Z" /><path d="M7.97591 9.36093C6.50928 9.36093 5.32034 8.17199 5.32034 6.70537C5.32034 5.23874 6.50928 4.0498 7.97591 4.0498C9.44253 4.0498 10.6315 5.23874 10.6315 6.70537C10.6315 8.17199 9.44256 9.36093 7.97591 9.36093ZM7.97591 5.37755C7.24259 5.37755 6.64812 5.97202 6.64812 6.70534C6.64812 7.43865 7.24259 8.03312 7.97591 8.03312C8.70922 8.03312 9.30369 7.43865 9.30369 6.70534C9.30369 5.97202 8.70925 5.37755 7.97591 5.37755Z" /></svg>
                <span>{locationDetails?.locationName
                  ? locationDetails?.locationName
                  : 'Albert Street PS TheirCare'}</span>
              </p>
            </div>
          </div>
          <div className="inner-details-switch">
            <p>Switch Location</p>
            <FormControl className="">
              {/* <InputLabel id="location-select-label">Choose a location</InputLabel> */}

              <button
                onClick={(event) => handleLocationClick(event)}
                className="btn btn-white btn-medium"
              >
                {selectedLocationName ? (
                  <span>{selectedLocationName}</span>
                ) : (
                  <span>Choose a location</span>
                )}
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="8" viewBox="0 0 13 8" fill="currentColor"><path d="M6.36391 5.06061L11.3137 0.110886L12.7279 1.5251L6.36391 7.88911L0 1.5251L1.41421 0.110886L6.36391 5.06061Z"></path></svg>
              </button>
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
                    width: anchorEl
                      ? `${anchorEl.offsetWidth}px`
                      : 'auto',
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
              >
                <Box p={1} sx={{ borderBottom: '1px solid #E0E0E0' }}>
                  <TextField
                    fullWidth
                    type="text"
                    placeholder="Search Location"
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

                {locations
                  .filter((option) =>
                    option.locationName
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase()),
                  )
                  .map((option) => (
                    <MenuItem
                      key={option}
                      onClick={() => handleLocationChange(option)}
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
                      <span className="py-1">
                        {option.locationName}
                      </span>
                    </MenuItem>
                  ))}
              </Menu>
            </FormControl>
          </div>
        </div>
      </div>

      {/* Inner sidebar layout with main content scrolling */}
      <div className="details-container">
        <Grid
          container
          rowSpacing={1}
          columnSpacing={{ xs: 1, sm: 2, md: 3 }}
        >
          <Grid item xs={12} sm={12} md={12} lg={3} xl={3}>
            <button className={isActive ? 'details-sidebar-open active' : 'details-sidebar-open'} onClick={toggleClass}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect y="4" width="14" height="2" rx="1" fill="currentColor" /><rect x="10" y="11" width="14" height="2" rx="1" fill="currentColor" /><rect y="18" width="14" height="2" rx="1" fill="currentColor" /><rect x="18" y="18" width="6" height="2" rx="1" fill="currentColor" /><rect y="11" width="6" height="2" rx="1" fill="currentColor" /><rect x="18" y="4" width="6" height="2" rx="1" fill="currentColor" /><circle cx="16" cy="5" r="2" stroke="currentColor" strokeWidth="2" /><circle cx="8" cy="12" r="2" stroke="currentColor" strokeWidth="2" /><circle cx="16" cy="19" r="2" stroke="currentColor" strokeWidth="2" /></svg>
            </button>
            <div className={isActive ? 'details-sidebar active' : 'details-sidebar'}>
              <button className='details-sidebar-close' onClick={toggleClass} />
              <LocationSidebar />
            </div>
          </Grid>
          <Grid item xs={12} sm={12} md={12} lg={9} xl={9}>
            {children}
          </Grid>
        </Grid>
      </div>
    </div>
  );
}
