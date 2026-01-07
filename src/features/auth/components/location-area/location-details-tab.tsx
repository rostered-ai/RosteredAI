import {
  Grid2 as Grid,
  InputAdornment,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Tooltip,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { usePlacesWidget } from 'react-google-autocomplete';
import { useNavigate } from 'react-router-dom';

import 'react-toastify/dist/ReactToastify.css';
import Messages from '@/constants/messages';
import { getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';
import Regex from '@/utils/regex';
import { fetchPlaceDetails } from '@/utils/utility';

import addressMarker from '../../../../assets/addressMarker.svg';
import FilterCaret from '../../../../assets/FilterCaret.svg';
import GoogleMapsIcon from '../../../../assets/GoogleMapsIcon.svg';
import IconTooltip from '../../../../assets/IconTooltip.svg';
import postCodeIcon from '../../../../assets/postCodeIcon.svg';
import suburbIcon from '../../../../assets/suburbIcon.svg';
// eslint-disable-next-line import/order
import userLogo from '../../../../assets/userLogo.svg';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { uerLocationDetails } from '../staff-components/reuseablestores';

interface FormFields {
  tenantLocationId: any;
  tenantId: any;
  lattitude: string;
  longitude: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string;
  postalCode: any;
  locationCapacity: any;
  status: 1;
  createdBy: any;
  modifiedBy: null;
  locationName: string;
  industry: string;
  contactPersonName: string;
  contactPersonEmail: string;
  contactPersonPhone: string;
  shortCode: string;
}

export const LocationDetailsTab = () => {
  const id = getUserAI();
  const navigate = useNavigate();
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({
    lat: -33.8688,
    lng: 151.2093,
  });
  const [country] = useState('au');
  const { locationDetails } = uerLocationDetails();
  console.log(locationDetails, 'locationDetails');
  const { ref: materialRef } = usePlacesWidget({
    apiKey: 'AIzaSyA9xsJVd6WMfGAGFbH4byE_drHFAU-upTg',
    onPlaceSelected: async (place: any) => {
      const businessName = await fetchPlaceDetails(place.place_id);
      populateFields(
        place.address_components,
        place.formatted_address,
        businessName,
      );
      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();
      setMapCenter({ lat, lng });
    },
    options: {
      types: ['geocode', 'establishment'],
      componentRestrictions: { country },
    },
  });

  const [allState, setAllState] = useState([]);
  const [formData, setFormData] = useState({
    tenantLocationId: '00000000-0000-0000-0000-000000000000',
    tenantId: id?.tenantId,
    lattitude: '',
    longitude: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    locationCapacity: null,
    status: 1,
    createdBy: id?.id,
    modifiedBy: null,
    locationName: '',
    industry: '',
    contactPersonName: '',
    contactPersonEmail: '',
    contactPersonPhone: null,
    shortCode: '',
  });
  const [errors, setErrors] = useState<Partial<FormFields>>({});

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = Math.max(0, parseInt(e.target.value))
      .toString()
      .slice(0, 4);
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const processedValue =
      name === 'locationCapacity' && value.trim() === '' ? null : value;

    const fieldName = name as keyof FormFields;

    setFormData((prevData: any) => ({
      ...prevData,
      [fieldName]: processedValue,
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

    if (businessName) {
      updatedFormData.addressLine1 = `${businessName}`.trim();
    } else if (streetNumber || route) {
      updatedFormData.addressLine1 = `${streetNumber} ${route}`.trim();
    } else if (formatted_address) {
      updatedFormData.addressLine1 = formatted_address.split(',')[0].trim();
    }

    setFormData((prevData) => ({
      ...prevData,
      ...updatedFormData,
    }));
  }

  const handleChangeSelect = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));
  };
  useEffect(() => {
    (async () => {
      try {
        const responseLookup: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=E61B0F32-5234-4D03-9256-01F88E67AD7B', //3
        );
        setAllState(responseLookup);
      } catch (err: any) {
        if (err?.response?.status === 404) {
          setAllState([]);
        }
        console.log(err);
      }
    })();
  }, []);
  const validateField = (name: keyof FormFields, value: string) => {
    let errorMessage = '';

    switch (name) {
      case 'locationName':
        if (!value) {
          errorMessage = 'Location Name is required';
        } else if (value.length > 50) {
          errorMessage = 'Max characters exceeded';
        }
        break;
      case 'contactPersonEmail':
        if (!value) {
          errorMessage = 'Contact Person Email is required';
        } else if (!/\S+@\S+\.\S+/.test(value)) {
          errorMessage = 'Please enter a valid email address';
        }
        break;
      case 'contactPersonName':
        if (!value) {
          errorMessage = 'Contact Person Name is required';
        } else if (value.length > 30) {
          errorMessage = 'Max 30 characters';
        }
        break;
      case 'locationCapacity':
        if (!value) {
          errorMessage = 'Location Capacity is required';
        } else if (value.length > 30) {
          errorMessage = 'Max 30 characters';
        }
        break;
      // case 'industry':
      //   if (!value) {
      //     errorMessage = 'Industry is required';
      //   } else if (value.length > 30) {
      //     errorMessage = 'Max 30 characters';
      //   }
      //   break;
      case 'contactPersonPhone':
        if (!value) {
          errorMessage = 'Contact Phone Number is required';
        } else if (!/^\+\d{12}$/.test(value)) {
          errorMessage = 'Please enter a valid phone number';
        }
        break;
      case 'addressLine1':
        if (!value) {
          errorMessage = 'Address Line 1 is required';
        } else if (value.length > 100) {
          errorMessage = 'Max 100 characters';
        }
        break;
      case 'city':
        if (!value) {
          errorMessage = 'Suburb is required';
        } else if (!/^[a-zA-Z\s]+$/.test(value)) {
          errorMessage = 'Only letters allowed';
        }
        break;

      case 'postalCode':
        if (!value) {
          errorMessage = Messages.LOCATION_SETUP.postalCode.required;
        } else if (!Regex.postalCode.test(value)) {
          errorMessage = Messages.LOCATION_SETUP.postalCode.invalid;
        } else if (isNaN(Number(value))) {
          errorMessage = Messages.LOCATION_SETUP.postalCode.invalid;
        }
        break;
      default:
        break;
    }

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: errorMessage,
    }));
  };

  const handleSubmit = () => {
    const isValid = Object.keys(formData).every((key) => {
      const fieldName = key as keyof FormFields;

      validateField(fieldName, formData[fieldName] as string);
      return !errors[fieldName];
    });

    if (isValid) {
      (async () => {
        try {
          const formDataInput = new FormData();
          for (const [, value] of formDataInput.entries()) {
            if (value instanceof File) {
              console.log('File name:', value.name);
              console.log('File size:', value.size);
            }
          }
          console.log(formData, 'formData');

          const response: any = await postData(
            'tenant',
            `/api/Tenant/save-location`,
            formData,
          );
          console.log(response);
          navigate('/app/location-area');
        } catch (err) {
          console.error(err);
        }
      })();
    }
  };

  return (
    <div className="form-container has-sticky-btn">
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8, lg: 9, xl: 9 }}>
          <div className="inner-form-section">
            <h5 className="inner-form-title">Location information</h5>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
              mt={2}
            >
              <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <div className="form-group">
                  <label htmlFor="#text-business-name" className="form-label">
                    Name<span style={{ color: 'red' }}>*</span>
                    <Tooltip title="Enter  Location Name" arrow>
                      <span
                        style={{
                          margin: '0px 0px 5px 5px',
                          display: 'inline-block',
                          verticalAlign: 'middle',
                        }}
                      >
                        <img
                          src={IconTooltip}
                          alt="info-button"
                          style={{ width: '14px', height: '14px' }}
                        />
                      </span>
                    </Tooltip>
                  </label>
                  <TextField
                    id="text-business-name"
                    placeholder="e.g. Brisbane Restaurant, Gold Coast Store"
                    type="text"
                    color="info"
                    size="small"
                    name="locationName"
                    value={formData.locationName}
                    onChange={handleChange}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={userLogo} />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                </div>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <div className="form-group">
                  <label htmlFor="#middle-name" className="form-label">
                    Short code
                    <span style={{ color: 'red' }}>*</span>
                  </label>
                  <TextField
                    type="text"
                    id="middle-name"
                    color="info"
                    autoComplete="false"
                    placeholder="e.g. BR,GC,S1"
                    size="small"
                    name="shortCode"
                    value={formData.shortCode}
                    onChange={handleChange}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={userLogo} />
                          </InputAdornment>
                        ),
                        autoComplete: 'new-password',
                      },
                    }}
                  />
                </div>
              </Grid>
            </Grid>
          </div>
          <div className="inner-form-section">
            <h5 className="inner-form-title">Address</h5>
            <div className="form-group">
              <label htmlFor="#abc" className="form-label">
                Search your Business Address
              </label>
              <TextField
                placeholder="Search Address"
                type="text"
                color="info"
                inputRef={materialRef}
                size="small"
                name="locationName"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment
                        position="end"
                        sx={{ width: '25px !important' }}
                      >
                        <img alt="micro" src={GoogleMapsIcon} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </div>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <div className="form-group">
                  <label htmlFor="#address-1" className="form-label">
                    Address Line 1<span style={{ color: 'red' }}>*</span>
                    <Tooltip title="Enter  Address Line 1" arrow>
                      <span
                        style={{
                          margin: '0px 0px 5px 5px',
                          display: 'inline-block',
                          verticalAlign: 'middle',
                        }}
                      >
                        <img
                          src={IconTooltip}
                          alt="info-button"
                          style={{ width: '16px', height: '16px' }}
                        />
                      </span>
                    </Tooltip>
                  </label>
                  <TextField
                    placeholder="Enter Address Line 1"
                    type="text"
                    color="info"
                    size="small"
                    name="addressLine1"
                    value={formData.addressLine1}
                    onChange={handleChange}
                    error={!!errors.addressLine1}
                    helperText={errors.addressLine1}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={addressMarker} />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                </div>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <div className="form-group">
                  <label htmlFor="address-2" className="form-label">
                    Address Line 2{' '}
                    <Tooltip title="Enter  Address Line 2" arrow>
                      <span
                        style={{
                          margin: '0px 0px 5px 5px',
                          display: 'inline-block',
                          verticalAlign: 'middle',
                        }}
                      >
                        <img
                          src={IconTooltip}
                          alt="info-button"
                          style={{ width: '16px', height: '16px' }}
                        />
                      </span>
                    </Tooltip>
                  </label>
                  <TextField
                    type="email"
                    color="info"
                    autoComplete="false"
                    placeholder="Enter Address Line 2"
                    size="small"
                    name="addressLine2"
                    value={formData.addressLine2}
                    onChange={handleChange}
                    // error={!!errors.addressLine2}
                    // helperText={errors.addressLine2}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={addressMarker} />
                          </InputAdornment>
                        ),
                        autoComplete: 'new-password',
                      },
                    }}
                  />
                </div>
              </Grid>
              <Grid size={{ xs: 9, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <div className="form-group">
                  <label htmlFor="#suburb" className="form-label">
                    Suburb
                    <span style={{ color: 'red' }}>*</span>
                    <Tooltip title="Enter Suburb" arrow>
                      <span
                        style={{
                          margin: '0px 0px 5px 5px',
                          display: 'inline-block',
                          verticalAlign: 'middle',
                        }}
                      >
                        <img
                          src={IconTooltip}
                          alt="info-button"
                          style={{ width: '16px', height: '16px' }}
                        />
                      </span>
                    </Tooltip>
                  </label>
                  <TextField
                    type="text"
                    color="info"
                    autoComplete="false"
                    placeholder="Enter Suburb"
                    size="small"
                    name="city"
                    value={formData.city}
                    error={!!errors.city}
                    helperText={errors.city}
                    onChange={handleChange}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={suburbIcon} />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                </div>
              </Grid>
              <Grid size={{ xs: 9, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <div className="form-group">
                  <label
                    htmlFor="#state"
                    style={{ display: 'block' }}
                    className="form-label"
                  >
                    State
                    <span style={{ color: 'red' }}>*</span>
                    <Tooltip title="Enter State" arrow>
                      <span
                        style={{
                          margin: '0px 0px 5px 5px',
                          display: 'inline-block',
                          verticalAlign: 'middle',
                        }}
                      >
                        <img
                          src={IconTooltip}
                          alt="info-button"
                          style={{ width: '16px', height: '16px' }}
                        />
                      </span>
                    </Tooltip>
                  </label>
                  <Select
                    type="text"
                    color="info"
                    autoComplete="false"
                    size="small"
                    name="state"
                    sx={{
                      height: '50px',
                      borderRadius: 2,

                      '& .MuiInputBase-root': {
                        borderRadius: '10px',
                      },
                    }}
                    IconComponent={() => (
                      <img
                        style={{ marginRight: '10px' }}
                        src={FilterCaret}
                        alt="industry-award"
                      />
                    )}
                    value={formData.state || ''}
                    onChange={handleChangeSelect}
                  >
                    <MenuItem disabled value="">
                      Select State
                    </MenuItem>
                    {allState.map((value: any, index: any) => (
                      <MenuItem key={index} value={value.name}>
                        {value.name}
                      </MenuItem>
                    ))}
                  </Select>
                </div>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <div className="form-group">
                  <label htmlFor="#postcode" className="form-label">
                    Postcode
                    <span style={{ color: 'red' }}>*</span>
                    <Tooltip title="Enter postcode" arrow>
                      <span
                        style={{
                          margin: '0px 0px 5px 5px',
                          display: 'inline-block',
                          verticalAlign: 'middle',
                        }}
                      >
                        <img
                          src={IconTooltip}
                          alt="info-button"
                          style={{ width: '16px', height: '16px' }}
                        />
                      </span>
                    </Tooltip>
                  </label>
                  <TextField
                    type="number"
                    color="info"
                    autoComplete="false"
                    placeholder="Enter your Contact Number"
                    size="small"
                    name="postcode"
                    value={formData.postalCode}
                    onChange={handleChange}
                    onInput={handleInput}
                    error={!!errors.postalCode}
                    helperText={errors.postalCode}
                    slotProps={{
                      htmlInput: {
                        maxLength: 13,
                      },
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={postCodeIcon} />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                </div>
              </Grid>
            </Grid>
          </div>
        </Grid>
      </Grid>
      <div className="btn-column device-sticky-btn">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
            <div className="btn-container btn-gap flex">
              <button
                className="btn btn-dark"
                onClick={() => navigate('/app/location-area')}
              >
                Back
              </button>
              <button className="btn btn-primary" onClick={handleSubmit}>
                Save & Next
              </button>
            </div>
          </Grid>
        </Grid>
      </div>
    </div>
  );
};
