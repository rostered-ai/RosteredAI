import {
  Box,
  Button,
  Checkbox,
  Grid,
  ListItemText,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import React, { useEffect, useState } from 'react';

import { getUserAI } from '@/lib/auth';
import { API_BASE_URL, postData } from '@/services/apiservices';

import CheckboxChecked from '../../../../../assets/CheckboxChecked.svg';
import CheckboxUnchecked from '../../../../../assets/CheckboxUnchecked.svg';
import CheckIcon from '../../../../../assets/CheckIcon.svg';
import DeleteIcon from '../../../../../assets/DeleteIconStaff.svg';
import DoubleCheckIcon from '../../../../../assets/DoubleCheckIcon.svg';
import classes from '../../../../auth/components/tenant-components/TenantRegistrationMain.module.css';
import { useManualStaff, useStaffEmployeeDetails } from '../reuseablestores';

type Locations = {
  [location: string]: string[];
};

type SelectedAreas = {
  [location: string]: string[];
};
export const AddStaffLocationArea = ({
  handleBack,
  handleNext,
}: {
  handleBack: any;
  handleNext: any;
}) => {
  const { EmployeeDetails } = useStaffEmployeeDetails();
  const user = getUserAI();
  const { StaffManualId } = useManualStaff();
  const [selectedAreas, setSelectedAreas] = useState<SelectedAreas>({});
  const [checkedParents, setCheckedParents] = useState<{
    [location: string]: boolean;
  }>({});
  console.log(selectedAreas, checkedParents);
  const locations: Locations = {
    'Location A': ['Area 1', 'Area 2'],
    'Location B': ['Area 3', 'Area 4'],
  };

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement>,
    area?: string,
  ) => {
    const selected = event.target.checked;
    if (area) {
      setSelectedAreas((prev) => {
        const location = Object.keys(locations).find((loc) =>
          locations[loc].includes(area),
        )!;
        const updatedAreas = selected
          ? [...(prev[location] || []), area]
          : (prev[location] || []).filter((item) => item !== area);

        return { ...prev, [location]: updatedAreas };
      });
    } else {
      const location = event.target.name as string;
      const areas = locations[location];
      setSelectedAreas((prev) => {
        const updatedAreas = selected ? areas : [];
        return { ...prev, [location]: updatedAreas };
      });
    }
  };

  useEffect(() => {
    Object.keys(locations).forEach((location) => {
      const areas = locations[location];
      const allSelected = areas.every((area) =>
        (selectedAreas[location] || []).includes(area),
      );
      setCheckedParents((prev) => ({
        ...prev,
        [location]: allSelected,
      }));
    });
  }, [selectedAreas]);

  const selectedCount = Object.values(selectedAreas).reduce(
    (count, areas) => count + areas.length,
    0,
  );
  console.log(selectedCount);

  const handleSubmit = () => {
    (async () => {
      try {
        const response: any = await postData(
          'staff',
          `/update-staff-manual-area`,
          {
            tblStaffId: StaffManualId,
            modifiedBy: user?.id,
            modifiedDate: new Date(),
            areas: Object.entries(selectedAreas).join(),
            defaultArea: 'string',
          },
        );
        console.log(response);
        handleNext();
      } catch (er) {
        console.log(er);
      }
    })();
  };

  return (
    <React.Fragment>
      <div className="form-container">
        <div className="inner-form-section">
          <h5 className="inner-form-title">Location/Areas</h5>
        </div>
        <>
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
              <div className='form-group'>
                <label
                  htmlFor="location-select"
                  className="form-label"
                >
                  Select Location/Areas <span style={{ color: 'red' }}>*</span>
                </label>
                <Select
                  labelId="location-select-label"
                  multiple
                  value={Object.entries(selectedAreas)}
                  onChange={() => { }}
                  renderValue={() =>
                    selectedCount > 0
                      ? `${selectedCount} child${selectedCount > 1 ? 's' : ''} selected`
                      : ''
                  }
                >
                  {Object.entries(locations).map(([location, areas]) => (
                    <React.Fragment key={location}>
                      <MenuItem>
                        <Checkbox
                          icon={<img src={CheckboxUnchecked} alt="checkbox-1" />}
                          checkedIcon={
                            <img src={CheckboxChecked} alt="checkbox--6" />
                          }
                          checked={checkedParents[location] || false}
                          onChange={(e) => handleChange(e)}
                          name={location}
                        />
                        <ListItemText primary={location} />
                      </MenuItem>

                      {areas.map((area) => (
                        <MenuItem key={area} value={area}>
                          <Checkbox
                            icon={
                              <img src={CheckboxUnchecked} alt="checkbox-1" />
                            }
                            checkedIcon={
                              <img src={CheckboxChecked} alt="checkbox--6" />
                            }
                            checked={
                              selectedAreas[location]?.includes(area) || false
                            }
                            onChange={(e) => handleChange(e, area)}
                          />
                          <ListItemText primary={area} />
                        </MenuItem>
                      ))}
                    </React.Fragment>
                  ))}
                </Select>
              </div>
            </Grid>
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <div className='form-group'>
                <label
                  htmlFor="area-payroll"
                  className="form-label"
                >
                  {`${EmployeeDetails.FirstName} ${EmployeeDetails.LastName}'s`}{' '}
                  default Area for payroll and other purposes.{' '}
                  <span style={{ color: 'red' }}>*</span>
                </label>
                <TextField
                  fullWidth
                  placeholder="Enter your Business Name"
                  type="text"
                  color="info"
                  size="small"
                  name="locationName"
                />
              </div>
            </Grid>
          </Grid>
          {Object.entries(selectedAreas).map(([locations, areas]) => {
            return (
              <div
                key={locations}
                style={{ display: 'flex', alignItems: 'center', gap: '20px' }}
              >
                <div
                  key={locations}
                  style={{
                    width: '100%',
                    height: '100%',
                    padding: 15,
                    background: '#E6F7FD',
                    borderRadius: 15,
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'flex-start',
                    gap: 10,
                    display: 'inline-flex',
                  }}
                >
                  <div
                    style={{
                      alignSelf: 'stretch',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      display: 'inline-flex',
                    }}
                  >
                    <div
                      style={{
                        color: '#222222',
                        fontSize: 20,
                        fontFamily: 'DM Sans',
                        fontWeight: '600',
                        wordWrap: 'break-word',
                      }}
                    >
                      {locations}
                    </div>
                    <div
                      style={{
                        color: '#595959',
                        fontSize: 12,
                        fontFamily: 'DM Sans',
                        fontWeight: '400',
                        wordWrap: 'break-word',
                      }}
                    >
                      Primary location
                    </div>
                  </div>
                  {areas.map((areas: any, index: number) => {
                    return (
                      <div
                        key={index}
                        style={{
                          alignSelf: 'stretch',
                          justifyContent: 'flex-start',
                          alignItems: 'center',
                          gap: 24,
                          display: 'inline-flex',
                        }}
                      >
                        <div
                          style={{
                            paddingLeft: 15,
                            borderLeft: '4px #8E8EFF solid',
                            flexDirection: 'column',
                            justifyContent: 'flex-start',
                            alignItems: 'flex-start',
                            gap: 14,
                            display: 'inline-flex',
                          }}
                        >
                          <div
                            style={{
                              color: '#222222',
                              fontSize: 16,
                              fontFamily: 'DM Sans',
                              fontWeight: '500',
                              wordWrap: 'break-word',
                            }}
                          >
                            {areas}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <button>
                  <img src={DeleteIcon} alt="DoubleCheckIcon" />
                </button>
              </div>
            );
          })}
        </>
        <span className={classes.businessDetailsTitle}>Default payroll Area</span>
        <Box sx={{ margin: '1rem 0rem' }}>
          <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          </Grid>
        </Box>
        <div
          style={{
            width: '100%',
            height: '100%',
            padding: 24,
            background: '#F8F8F8',
            borderRadius: 20,
            flexDirection: 'column',
            justifyContent: 'flex-start',
            alignItems: 'flex-start',
            gap: 10,
            display: 'inline-flex',
          }}
        >
          <div
            style={{
              alignSelf: 'stretch',
              paddingBottom: 20,
              borderBottom: '1px #CECECE solid',
              justifyContent: 'space-between',
              alignItems: 'center',
              display: 'inline-flex',
            }}
          >
            <div
              style={{
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                gap: 14,
                display: 'inline-flex',
              }}
            >
              <div
                style={{
                  color: '#222222',
                  fontSize: 20,
                  fontFamily: 'DM Sans',
                  fontWeight: '600',
                  wordWrap: 'break-word',
                }}
              >
                Brisbane CBD Day Care
              </div>
            </div>
            <div
              style={{
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                gap: 14,
                display: 'inline-flex',
              }}
            >
              <div
                style={{
                  color: '#222222',
                  fontSize: 16,
                  fontFamily: 'DM Sans',
                  fontWeight: '400',
                  wordWrap: 'break-word',
                }}
              >
                Ankit Gajera works in
              </div>
            </div>
          </div>
          <div
            style={{
              alignSelf: 'stretch',
              paddingTop: 10,
              paddingBottom: 10,
              justifyContent: 'space-between',
              alignItems: 'center',
              display: 'inline-flex',
            }}
          >
            <div
              style={{
                paddingLeft: 15,
                borderLeft: '4px #8E8EFF solid',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                gap: 14,
                display: 'inline-flex',
              }}
            >
              <div
                style={{
                  color: '#222222',
                  fontSize: 16,
                  fontFamily: 'DM Sans',
                  fontWeight: '500',
                  wordWrap: 'break-word',
                }}
              >
                Administration
              </div>
            </div>
            <img src={CheckIcon} alt="check-icon" />
          </div>
          <div
            style={{
              alignSelf: 'stretch',
              paddingTop: 10,
              paddingBottom: 10,
              justifyContent: 'space-between',
              alignItems: 'center',
              display: 'inline-flex',
            }}
          >
            <div
              style={{
                paddingLeft: 15,
                borderLeft: '4px #FF8E8E solid',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                gap: 14,
                display: 'inline-flex',
              }}
            >
              <div
                style={{
                  color: '#222222',
                  fontSize: 16,
                  fontFamily: 'DM Sans',
                  fontWeight: '500',
                  wordWrap: 'break-word',
                }}
              >
                Joey&apos;s Cert III
              </div>
            </div>
            <img src={CheckIcon} alt="check-icon" />
          </div>
          <div
            style={{
              alignSelf: 'stretch',
              paddingTop: 10,
              justifyContent: 'space-between',
              alignItems: 'center',
              display: 'inline-flex',
            }}
          >
            <div
              style={{
                paddingLeft: 15,
                borderLeft: '4px #54D6FF solid',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                gap: 14,
                display: 'inline-flex',
              }}
            >
              <div
                style={{
                  color: '#222222',
                  fontSize: 16,
                  fontFamily: 'DM Sans',
                  fontWeight: '500',
                  wordWrap: 'break-word',
                }}
              >
                Koala&apos;s Cert III
              </div>
            </div>
            <div
              style={{
                width: 24,
                height: 24,
                paddingTop: 5.5,
                paddingBottom: 5.99,
                paddingRight: 0.52,
                justifyContent: 'center',
                alignItems: 'center',
                display: 'flex',
              }}
            >
              <img src={DoubleCheckIcon} alt="DoubleCheckIcon" />
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Button
            size="large"
            variant="text"
            onClick={handleBack}
            sx={{
              mt: 2,
              color: 'white',
              fontSize: 14,
              height: '50px',
              width: '240px',
              borderRadius: '10px',
              fontFamily: 'DM Sans',
              fontWeight: '700',
              textTransform: 'uppercase',
              wordWrap: 'break-word',
              mb: 2,
              background: 'rgba(34, 34, 34, 1)',
            }}
          >
            Back
          </Button>
          <Button
            size="large"
            variant="text"
            onClick={handleSubmit}
            sx={{
              mt: 2,
              mb: 2,
              ml: 2,
              borderRadius: '10px',
              height: '50px',
              background: 'deepskyblue',
              fontFamily: 'DM Sans, sans-serif',
              fontWeight: 600,
              width: '240px',
              fontSize: 14,
              color: '#ffff',
              boxShadow: '0px 24px 40px -8px rgba(1, 173, 239, 0.2)',
            }}
          >
            Update & Exit
          </Button>
        </div>
      </div>
    </React.Fragment>
  );
};
