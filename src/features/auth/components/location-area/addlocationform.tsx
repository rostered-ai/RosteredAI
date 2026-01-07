import {
  Box,
  FormHelperText,
  Grid2 as Grid,
  InputAdornment,
  ListSubheader,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Tooltip,
} from '@mui/material';
import { GoogleMap, MarkerF, useJsApiLoader } from '@react-google-maps/api';
import React, { useEffect, useRef, useState } from 'react';
import { usePlacesWidget } from 'react-google-autocomplete';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import searchIcon from '@/assets/searchIcon.svg';
import SearchableDropdown from '@/components/ui/StateSelectWithSearch/ControlledSearchableSelect';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { FieldLimits } from '@/constants/fieldLimits';
import Messages from '@/constants/messages';
import { getAdminAI, getUserAI } from '@/lib/auth';
import { API_BASE_URL, getData, postData } from '@/services/apiservices';

import 'react-toastify/dist/ReactToastify.css';
import {
  FieldValidators,
  getCharacterValidationMessage,
} from '@/utils/fieldPatterns';
import Regex from '@/utils/regex';
import { fetchPlaceDetails } from '@/utils/utility';

import addressMarker from '../../../../assets/addressMarker.svg';
import FilterCaret from '../../../../assets/FilterCaret.svg';
import GoogleMapsIcon from '../../../../assets/GoogleMapsSerachIcon.svg';
import IconTooltip from '../../../../assets/IconTooltip.svg';
import LocationIcon from '../../../../assets/LocationIconNav.svg';
import multiUserIcon from '../../../../assets/multiUserIcon.svg';
import postCodeIcon from '../../../../assets/postCodeIcon.svg';
import shortCodeIcon from '../../../../assets/short-code-icon.svg';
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
  contactPersonPhone: string | null;
  shortCode: string;
}

export const AddLocationForm = () => {
  const id = getUserAI();
  const navigate = useNavigate();
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({
    lat: -33.8688, // Default to Sydney
    lng: 151.2093,
  });
  const [isLoading, setIsLoading] = useState(false); // Loading state

  const [country] = useState('au');
  const { locationDetails } = uerLocationDetails();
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
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: 'AIzaSyA9xsJVd6WMfGAGFbH4byE_drHFAU-upTg',
  });

  const admin = getAdminAI();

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
    modifiedBy: admin?.id,
    locationName: '',
    industry: '',
    contactPersonName: '',
    contactPersonEmail: '',
    contactPersonPhone: null,
    shortCode: '',
  });
  const [errors, setErrors] = useState<Partial<FormFields>>({});

  useEffect(() => {
    if (locationDetails !== null) {
      const getLocation = () => {
        setFormData(locationDetails);
      };
      getLocation();
    }
  }, [locationDetails]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = Math.max(0, Number.parseInt(e.target.value))
      .toString()
      .slice(0, 4);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    if (fieldName === 'locationCapacity') {
      if (!/^\d{0,5}$/.test(value)) {
        return; // Do not update state or trigger validation if invalid
      }
    }

    const processedValue =
      fieldName === 'locationCapacity' && value.trim() === '' ? null : value;

    setFormData((prevData: any) => ({
      ...prevData,
      [fieldName]: processedValue,
    }));

    const error = validateField(fieldName, value);
    setErrors((prevErrors) => ({
      ...prevErrors,
      [fieldName]: error,
    }));
  };
  const containerStyle = {
    width: '400px',
    height: '400px',
    zIndex: 3,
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

    setFormData((prevData) => {
      const newFormData = { ...prevData, ...updatedFormData };

      for (const fieldName of Object.keys(
        updatedFormData,
      ) as (keyof AddressData)[]) {
        const error = validateField(
          fieldName,
          newFormData[fieldName] as string,
        );

        setErrors((prevErrors) => ({
          ...prevErrors,
          [fieldName]: error,
        }));
      }

      return newFormData;
    });
  }

  useEffect(() => {
    (async () => {
      try {
        const responseLookup: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=E61B0F32-5234-4D03-9256-01F88E67AD7B', //3
        );
        setAllState(responseLookup);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  const handleChangeSelect = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));

    const error = validateField(fieldName, value);
    setErrors((prevErrors) => ({
      ...prevErrors,
      [fieldName]: error,
    }));
  };

  const FieldValidationMap: Record<string, keyof typeof FieldValidators> = {
    addressLine1: 'address',
    addressLine2: 'address',
    contactPersonName: 'name',
    contactPersonLastName: 'name',
    city: 'suburb',
    shortCode: 'shortCode',
    locationName: 'locationName',
  };

  const validateField = (name: keyof FormFields, value: string): string => {
    let errorMessage = '';

    switch (name) {
      case 'locationName':
        if (!(value ?? '').trim()) {
          errorMessage = Messages.LOCATIONS.name.required;
        }
        break;

      case 'shortCode':
        if (!(value ?? '').trim()) {
          errorMessage = Messages.LOCATIONS.shortCode.required;
        }
        break;

      case 'addressLine1':
        if (!(value ?? '').trim()) {
          errorMessage = Messages.LOCATIONS.addressLine1.required;
        }

        break;

      case 'locationCapacity': {
        if (value) {
          const numberOnlyPattern = /^[0-9]+$/;

          if (numberOnlyPattern.test(value) === false) {
            errorMessage = 'Only numeric characters are allowed.'; // or use Messages.LOCATIONS.locationCapacity.onlyNumbers
          } else {
            const numberValue = Number(value);

            if (numberValue < 1) {
              errorMessage = Messages.LOCATIONS.locationCapacity.minValue; // e.g. "Capacity must be greater than 0"
            } else if (numberValue > 55555) {
              errorMessage = Messages.LOCATIONS.locationCapacity.maxValue; // e.g. "Capacity cannot exceed 55555"
            }
          }
        }
        break;
      }

      case 'city':
        if (!(value ?? '').trim()) {
          errorMessage = Messages.LOCATIONS.suburb.required;
        }
        break;

      case 'state':
        if (!value) {
          errorMessage = Messages.LOCATIONS.state.required;
        }
        break;

      case 'postalCode':
        if (!value) {
          errorMessage = Messages.LOCATIONS.postcode.required;
        } else if (!Regex.postalCode.test(value)) {
          errorMessage = Messages.LOCATIONS.postcode.invalid;
        } else if (Number.isNaN(Number(value))) {
          errorMessage = Messages.LOCATIONS.postcode.invalid;
        }
        break;

      default:
        break;
    }

    if (!errorMessage && FieldValidationMap[name]) {
      const patternKey = FieldValidationMap[name];
      const charError = getCharacterValidationMessage(value, patternKey);
      if (charError) errorMessage = charError;
    }

    return errorMessage;
  };

  const handleSubmit = async () => {
    const newErrors: Partial<FormFields> = {};

    for (const key of Object.keys(formData)) {
      const fieldName = key as keyof FormFields;
      const error = validateField(fieldName, formData[fieldName] as string);
      if (error) {
        newErrors[fieldName] = error;
      }
    }

    setErrors(newErrors);

    const isValid = Object.keys(newErrors).length === 0;

    if (isValid) {
      try {
        setIsLoading(true);
        const payloadData = {
          ...formData,
          addressLine1: formData.addressLine1.trim(),
          addressLine2: formData.addressLine2.trim(),
          city: formData.city.trim(),
          shortCode: formData.shortCode.trim(),
          locationName: formData.locationName.trim(),
        };
        await postData('tenant', `/api/Tenant/save-location`, payloadData);
        toast.success('Tenant location created successfully'); // Show success toast

        navigate('/app/location-area');
      } catch (err) {
        console.error('Error saving location:', err);
        toast.error('Failed to create new location'); // Show success toast
      } finally {
        setIsLoading(false); // Reset loading state
      }
    }
  };

  // custom search options

  const allStateOptions = allState.map((s: any) => ({
    label: s.name,
    value: s.name,
  }));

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
                    error={!!errors.locationName}
                    helperText={errors.locationName}
                    onChange={handleChange}
                    // error={!!errors.FirstName}
                    // helperText={errors.FirstName}
                    slotProps={{
                      input: {
                        inputProps: {
                          maxLength: FieldLimits.locationName,
                        },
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
                    placeholder="e.g. BR, GC, S1"
                    size="small"
                    name="shortCode"
                    value={formData.shortCode}
                    onChange={handleChange}
                    error={!!errors.shortCode}
                    helperText={errors.shortCode}
                    // error={!!errors.MiddleName}
                    // helperText={errors.MiddleName}
                    slotProps={{
                      input: {
                        inputProps: {
                          maxLength: FieldLimits.shortCode,
                        },
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={shortCodeIcon} />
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
                Search Your Business Address
              </label>
              <TextField
                placeholder="Search Address"
                type="text"
                color="info"
                inputRef={materialRef}
                size="small"
                name="locationNameSearch"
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
                        inputProps: {
                          maxLength: FieldLimits.addressLine1,
                        },
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={LocationIcon} />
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
                    {/* <span style={{ color: 'red' }}>*</span> */}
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
                    error={!!errors.addressLine2}
                    helperText={errors.addressLine2}
                    slotProps={{
                      input: {
                        inputProps: {
                          maxLength: FieldLimits.addressLine2,
                        },
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={LocationIcon} />
                          </InputAdornment>
                        ),
                        autoComplete: 'new-password',
                      },
                    }}
                  />
                </div>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <div className="form-group">
                  <label htmlFor="business-search" className="form-label">
                    Location Capacity{' '}
                    {/* <span style={{ color: 'red' }}>*</span> */}
                    <Tooltip title="Enter Location Capacity" arrow>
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
                    placeholder="Enter Location Capacity"
                    size="small"
                    name="locationCapacity"
                    value={formData.locationCapacity}
                    onChange={handleChange}
                    onKeyPress={(e) => {
                      if (!/[0-9]/.test(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    onPaste={(e) => {
                      const paste = e.clipboardData.getData('text');
                      const current = formData.locationCapacity || '';

                      // Check: numeric and max length 5
                      if (
                        !/^\d+$/.test(paste) ||
                        (current + paste).length > 5
                      ) {
                        e.preventDefault();
                        // toast.warning('Please paste up to 5 digits only');
                      }
                    }}
                    error={!!errors.locationCapacity}
                    helperText={errors.locationCapacity}
                    slotProps={{
                      input: {
                        inputProps: {
                          maxLength: FieldLimits.locationCapacity,
                        },
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={multiUserIcon} />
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
                    onChange={handleChange}
                    error={!!errors.city}
                    helperText={errors.city}
                    slotProps={{
                      input: {
                        inputProps: {
                          maxLength: FieldLimits.suburb,
                        },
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
                  <SearchableSelect
                    name="state"
                    options={allStateOptions}
                    value={formData.state}
                    onChange={handleChangeSelect}
                    error={!!errors.state}
                    placeholder="Select State"
                    searchConfig={{
                      placeholder: 'Search state',
                    }}
                  />

                  {errors.state && (
                    <FormHelperText sx={{ color: '#d32f2f' }}>
                      {errors.state}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid size={{ xs: 9, sm: 6, md: 6, lg: 6, xl: 6 }}>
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
                    placeholder="Enter postcode"
                    size="small"
                    name="postalCode"
                    inputProps={{
                      maxLength: 13,
                    }}
                    value={formData.postalCode}
                    onChange={handleChange}
                    onInput={handleInput}
                    error={!!errors.postalCode}
                    helperText={errors.postalCode}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={postCodeIcon} />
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
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }}>
          <div className="inner-form-section">
            <h5 className="inner-form-title">Map</h5>

            <GoogleMap
              mapContainerStyle={containerStyle}
              center={mapCenter}
              zoom={14}
            >
              <MarkerF position={mapCenter} />
            </GoogleMap>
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
              <button
                className="btn btn-primary"
                style={{ opacity: isLoading ? 0.5 : 1 }}
                onClick={handleSubmit}
                disabled={isLoading} // Disable button while loading
              >
                {isLoading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </Grid>
        </Grid>
      </div>
    </div>
  );
};
