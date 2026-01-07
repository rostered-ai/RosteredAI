/* eslint-disable import/no-unresolved */
import {
  MenuItem,
  FormControl,
  TextField,
  Menu,
  Box,
  Grid2 as Grid,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';

import markJohn from '@/assets/markJohn.png';
import SearchIcon from '@/assets/searchLocationIcon.svg';
import backgroundimage from '@/assets/staff-header-pattern.png';
import { useStaff } from '@/features/auth/components/staff-components/reuseablestores';
import { getUserAI } from '@/lib/auth';
import { postData } from '@/services/apiservices';
import { StaffType } from '@/types/admin-components-types';

import StaffSidebar from '../ui/staff-sidebar/staff-sidebar';

export function StaffLayout({ children }: { children: React.ReactNode }) {
  const [staff, setStaff] = useState<any[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const user = getUserAI();
  const { staffDetails, changeValueStaff } = useStaff();

  const [selectedLocation, setSelectedLocation] = useState<string>(
    staffDetails?.firstName
      ? `${staffDetails.firstName} ${staffDetails.lastName}`
      : '',
  );
  useEffect(() => {
    (async () => {
      try {
        const staffData = {
          search: '',
          sortBy: 'CreatedDate',
          order: 'desc',
          status: null,
          page: 1,
          pageSize: 200,
          tenantID: user?.tenantId,
          locationFilter: '',
          awardTagsFilter: '',
          qualificationFilter: '',
          positionsFilter: '',
          areaFilter: '',
          permissionFilter: '',
          payGroupFilter: '',
          payrollIDFilter: '00000000-0000-0000-0000-000000000000',
        };
        const responseStaff: any = await postData(
          'staff',
          `/api/staff`,
          staffData,
        );
        setStaff(responseStaff.staffResponseListWithoutTotalCount);
        if (!staffDetails?.tblStaffId) {
          const storedId = localStorage.getItem('selectedStaff');
          const foundStaff =
            responseStaff.staffResponseListWithoutTotalCount.find(
              (s: any) => s.tblStaffId.toString() == storedId,
            );

          if (foundStaff) {
            setSelectedLocation(
              `${foundStaff.firstName} ${foundStaff.lastName}`,
            );
            changeValueStaff(foundStaff);
          } else {
            console.log('No matching staff found');
          }
        }
      } catch (err: any) {
        console.error('Error fetching locations:', err);
      }
    })();
  }, []);
  useEffect(() => {
    if (staffDetails?.firstName && staffDetails?.lastName) {
      setSelectedLocation(`${staffDetails.firstName} ${staffDetails.lastName}`);
    }
  }, [staffDetails]);

  const handleLocationChange = (value: StaffType) => {
    setSelectedLocation(`${value.firstName} ${value.lastName}`);
    localStorage.setItem('selectedStaff', value.tblStaffId);
    changeValueStaff(value);
    setAnchorEl(null);
  };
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

  return (
    <div className="inner-page-container inner-page-container-padding">
      {/* Main content with location header and inner sidebar */}
      {/* Location header */}
      <div className="staff-header-breadcrumb breadcrumb-sticky">
        <ul className="breadcrumb pt-[20px]">
          <li>
            <NavLink to={'/app/staff-registration'}>Staff</NavLink>
          </li>
          <li className="selected">
            {staffDetails?.firstName
              ? ` ${staffDetails?.firstName} ${staffDetails?.lastName}`
              : 'Mark John'}
          </li>
        </ul>
        <div className="staff-header">
          <img src={backgroundimage} alt="" className="staff-header-pattern" />
          <div className="staff-user">
            <div className="staff-user-img">
              <img
                src={
                  staffDetails?.profilePic ? staffDetails?.profilePic : markJohn
                }
                alt="User"
              />
              <a
                href="#"
                title="Change Image"
                className="change-staff-user-img"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 15 15"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M14.5911 4.16309L13.2405 5.51367C13.1028 5.65137 12.8802 5.65137 12.7425 5.51367L9.49052 2.26172C9.35282 2.12402 9.35282 1.90137 9.49052 1.76367L10.8411 0.413086C11.389 -0.134766 12.2796 -0.134766 12.8304 0.413086L14.5911 2.17383C15.1419 2.72168 15.1419 3.61231 14.5911 4.16309ZM8.33036 2.92383L0.637001 10.6172L0.0159074 14.1768C-0.0690536 14.6572 0.349892 15.0732 0.830361 14.9912L4.38993 14.3672L12.0833 6.67383C12.221 6.53613 12.221 6.31348 12.0833 6.17578L8.83134 2.92383C8.69071 2.78613 8.46806 2.78613 8.33036 2.92383ZM3.63993 9.95801C3.4788 9.79688 3.4788 9.53906 3.63993 9.37793L8.15165 4.86621C8.31278 4.70508 8.57059 4.70508 8.73173 4.86621C8.89286 5.02734 8.89286 5.28516 8.73173 5.44629L4.22001 9.95801C4.05888 10.1191 3.80106 10.1191 3.63993 9.95801ZM2.58231 12.4219H3.98856V13.4854L2.09892 13.8164L1.18778 12.9053L1.51884 11.0156H2.58231V12.4219Z" />
                </svg>
              </a>
            </div>
            <h1 className="staff-user-name">
              {staffDetails?.firstName
                ? ` ${staffDetails?.firstName} ${staffDetails?.lastName}`
                : 'Mark John'}
            </h1>
          </div>
          <div className="staff-switch">
            <p>Switch Employee</p>
            <FormControl className="">
              <button
                onClick={(event) => handleLocationClick(event)}
                className="btn btn-white btn-medium"
              >
                {selectedLocation ? (
                  <span>{selectedLocation}</span>
                ) : (
                  <span>Choose a Employee</span>
                )}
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
                  '& .py-1': {
                    width: '100%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  },
                }}
              >
                <Box p={1} sx={{ borderBottom: '1px solid #E0E0E0' }}>
                  <TextField
                    fullWidth
                    type="text"
                    placeholder="Search Employee"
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
                        fontSize: '14px',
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

                {staff
                  .filter(
                    (option) =>
                      option.firstName &&
                      option.lastName
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase()),
                  )
                  .map((option, index) => (
                    <MenuItem
                      key={`${option.firstName}"_"${index}`}
                      onClick={() => handleLocationChange(option)}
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
                    >
                      <span className="py-1">
                        {option.firstName} {option.lastName}
                      </span>
                    </MenuItem>
                  ))}
              </Menu>
            </FormControl>
          </div>
        </div>
      </div>
      <div className="staff-info-container">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 4, md: 4, lg: 4, xl: 3 }}>
            <div className="staff-sidebar">
              <StaffSidebar />
            </div>
          </Grid>

          <Grid size={{ xs: 12, sm: 8, md: 8, lg: 8, xl: 9 }}>
            <div>{children}</div>
          </Grid>
        </Grid>
      </div>
    </div>
  );
}
