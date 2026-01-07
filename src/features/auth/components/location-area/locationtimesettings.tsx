import { Box, Button, Grid, InputAdornment, TextField } from '@mui/material';
import React, { useState } from 'react';
import { usePlacesWidget } from 'react-google-autocomplete';

// import { API_BASE_URL, postData } from '@/services/apiservices';

import 'react-toastify/dist/ReactToastify.css';
// import addressMarker from '../../../../assets/addressMarker.svg';
// import contactphoneIcon from '../../../../assets/contactphoneIcon.svg';
import GoogleMapsIcon from '../../../../assets/GoogleMapsIcon.svg';
// import postCodeIcon from '../../../../assets/postCodeIcon.svg';
// import suburbIcon from '../../../../assets/suburbIcon.svg';
import userLogo from '../../../../assets/userLogo.svg';
import { useManualEmployee } from '../staff-components/reuseablestores';
import classes from '../tenant-components/TenantRegistrationMain.module.css';
import { fetchPlaceDetails } from '@/utils/utility';

interface FormFields {
  Name: any;
  Short_code: any;
  Suburb: string;
  AddressLine1: string;
  AddressLine2: string;
  State: string;
  PostCode: string;
}

export const AddLocationForm = ({
  handleBack,
  handleNext,
}: {
  handleBack: any;
  handleNext: any;
}) => {
  const [country] = useState('au');
  const { ref: materialRef } = usePlacesWidget({
    apiKey: 'AIzaSyA9xsJVd6WMfGAGFbH4byE_drHFAU-upTg',
    onPlaceSelected: async (place: any) => {
      const businessName = await fetchPlaceDetails(place.place_id);
      populateFields(
        place.address_components,
        place.formatted_address,
        businessName,
      );
      console.log(place);
    },
    options: {
      types: ['geocode', 'establishment'],
      componentRestrictions: { country },
    },
  });
  const { ManualStaffEmployee, changeValue } = useManualEmployee();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    changeValue((prevData: any) => ({
      ...prevData,
      [fieldName]: value,
    }));
  };

  function populateFields(
    components: any[],
    formatted_address: string,
    businessName: any,
  ) {
    type AddressData = {
      addressLine1: string;
      addressLine2: string;
      city: string;
      state: string;
      postalCode: string;
    };

    // Temporarily store individual address parts
    let streetNumber = '';
    let route = '';
    const updatedFormData: Partial<AddressData> = {};

    const fieldMap: { [key: string]: keyof AddressData } = {
      sublocality_level_1: 'addressLine2',
      locality: 'city',
      administrative_area_level_1: 'state',
      postal_code: 'postalCode',
    };

    components.forEach((item: any) => {
      const type = item.types[0];

      if (type === 'street_number') {
        streetNumber = item.long_name;
      } else if (type === 'route') {
        route = item.long_name;
      } else {
        const fieldKey = fieldMap[type];
        if (fieldKey) {
          updatedFormData[fieldKey] =
            fieldKey === 'postalCode'
              ? String(item.long_name)
              : fieldKey === 'state'
                ? `${item.short_name} - ${item.long_name}`
                : item.long_name;
        }
      }
    });

    // Combine street_number and route to form addressLine1
    if (businessName) {
      updatedFormData.addressLine1 = `${businessName}`.trim();
    } else if (streetNumber || route) {
      updatedFormData.addressLine1 = `${streetNumber} ${route}`.trim();
    } else if (formatted_address) {
      // If addressLine1 is still empty, use formatted_address up to the first comma
      updatedFormData.addressLine1 = formatted_address.split(',')[0].trim();
    }

    changeValue(updatedFormData);
  }

  const handleSubmit = () => {
    (async () => {
      try {
        const formDataInput = new FormData();
        for (const [, value] of formDataInput.entries()) {
          if (value instanceof File) {
            console.log('File name:', value.name);
            console.log('File size:', value.size);
          }
        }

        // const response: any = await postData(`${API_BASE_URL}/`);
        // console.log(response);
        handleNext();
      } catch (err) {
        console.error(err);
      }
    })();
  };

  return (
    <Box>
      <div style={{ display: 'flex', gap: '30px' }}>
        <div>
          <span className={classes.businessDetailsTitle}>
            Public holiday setup
          </span>
          <Box sx={{ width: '100%', margin: '1rem 0rem' }}>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <div>
                <label
                  htmlFor="#text-business-name"
                  className={classes.fontSubheaderorbutton}
                >
                  Holiday Regions<span style={{ color: 'red' }}>*</span>
                </label>
                <TextField
                  fullWidth
                  id="text-business-name"
                  margin="dense"
                  placeholder="Enter your Business Name"
                  type="text"
                  color="info"
                  sx={{
                    borderRadius: 2,
                    marginBottom: 3,
                    '& .MuiInputBase-root': {
                      borderRadius: '10px',
                      height: '50px',
                    },
                  }}
                  size="small"
                  name="FirstName"
                  value={ManualStaffEmployee.FirstName}
                  onChange={handleChange}
                  // error={!!errors.FirstName}
                  // helperText={errors.FirstName}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <img alt="micro" src={userLogo} />
                      </InputAdornment>
                    ),
                  }}
                />
              </div>
              <Grid item xs={3}>
                <div>
                  <label
                    htmlFor="#text-business-name"
                    className={classes.fontSubheaderorbutton}
                  >
                    Select Date<span style={{ color: 'red' }}>*</span>
                  </label>
                  <TextField
                    fullWidth
                    id="text-business-name"
                    margin="dense"
                    placeholder="Enter your Business Name"
                    type="text"
                    color="info"
                    sx={{
                      borderRadius: 2,
                      marginBottom: 3,
                      '& .MuiInputBase-root': {
                        borderRadius: '10px',
                        height: '50px',
                      },
                    }}
                    size="small"
                    name="FirstName"
                    value={ManualStaffEmployee.FirstName}
                    onChange={handleChange}
                    // error={!!errors.FirstName}
                    // helperText={errors.FirstName}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={userLogo} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </div>
              </Grid>
              <Grid item xs={3}>
                <div>
                  <label
                    htmlFor="#middle-name"
                    className={classes.fontSubheaderorbutton}
                  >
                    Set Time
                    <span style={{ color: 'red' }}>*</span>
                  </label>
                  <TextField
                    margin="dense"
                    fullWidth
                    type="text"
                    id="middle-name"
                    color="info"
                    autoComplete="false"
                    placeholder="Enter your Middle Name"
                    size="small"
                    name="MiddleName"
                    sx={{
                      borderRadius: 2,
                      marginBottom: 3,
                      '& .MuiInputBase-root': {
                        borderRadius: '10px',
                        height: '50px',
                      },
                    }}
                    value={ManualStaffEmployee.MiddleName}
                    onChange={handleChange}
                    // error={!!errors.MiddleName}
                    // helperText={errors.MiddleName}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={userLogo} />
                        </InputAdornment>
                      ),
                      autoComplete: 'new-password',
                    }}
                  />
                </div>
              </Grid>
            </Grid>
          </Box>
          <span className={classes.businessDetailsTitle}>Time settings</span>
          <Box sx={{ width: '75%', margin: '1rem 0rem' }}>
            <div>
              <label htmlFor="#abc" className={classes.fontSubheaderorbutton}>
                Select Time Zone
              </label>
              <TextField
                fullWidth
                margin="dense"
                placeholder="Enter your Business Name"
                type="text"
                color="info"
                sx={{
                  borderRadius: 2,
                  marginBottom: 3,
                  '& .MuiInputBase-root': {
                    borderRadius: '10px',
                    height: '50px',
                  },
                }}
                inputRef={materialRef}
                size="small"
                name="locationName"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <img alt="micro" src={GoogleMapsIcon} />
                    </InputAdornment>
                  ),
                }}
              />
            </div>
          </Box>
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
          Save & Next
        </Button>
      </div>
    </Box>
  );
};
