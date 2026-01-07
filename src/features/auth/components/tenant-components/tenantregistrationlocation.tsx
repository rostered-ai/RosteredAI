import {
  Box,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  FormHelperText,
  Grid2 as Grid,
  InputAdornment,
  SelectChangeEvent,
  TextField,
  Tooltip,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { usePlacesWidget } from 'react-google-autocomplete';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';
import { Spinner } from '@/components/ui/spinner';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import Messages from '@/constants/messages';
import { getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';

import 'react-toastify/dist/ReactToastify.css';
import contactphoneIcon from '../../../../assets/contactphoneIcon.svg';
import deleteIcon from '../../../../assets/deleteIcon.svg';
import EditIcon from '../../../../assets/EditIcon.svg';
import GoogleMapsIcon from '../../../../assets/GoogleMapsIcon.svg';
import IconEmail from '../../../../assets/IconEmail.svg';
import IconTooltip from '../../../../assets/IconTooltip.svg';
import LocationIcon from '../../../../assets/LocationIconNav.svg';
import multiUserIcon from '../../../../assets/multiUserIcon.svg';
import PostalCodeIcon from '../../../../assets/PostalCodeIcon.svg';
// eslint-disable-next-line import/no-unresolved
import LocationNameIcon from '../../../../assets/suburbIcon.svg';
import userIcon from '../../../../assets/userLogo.svg';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import {
  uerLocationDetails,
  useAPITrigger,
} from '../staff-components/reuseablestores';

import classes from './TenantRegistrationMain.module.css';

import 'react-phone-input-2/lib/style.css';
import Regex from '@/utils/regex';
import { fetchPlaceDetails, validateAustralianMobile } from '@/utils/utility';
import { FieldLimits } from '@/constants/fieldLimits';
import {
  FieldValidators,
  getCharacterValidationMessage,
} from '@/utils/fieldPatterns';

import InformationTooltipIcon, {
  InformationTooltipWithoutAsterisk,
} from '../location-area/updatedAddLocation/InformationTooltipIcon';

interface FormFields {
  tenantLocationId: any;
  locationName: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: any;
  locationCapacity: string | null;
  industry: string;
  contactPersonPhone: any;
  contactPersonFirstName: string;
  contactPersonLastName: string;
  latitude: string;
  longitude: string;
  contactPersonEmail: string;
}

const initialFormData: FormFields = {
  tenantLocationId: '',
  locationName: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  locationCapacity: null,
  industry: '',
  latitude: '',
  longitude: '',
  contactPersonPhone: null,
  contactPersonFirstName: '',
  contactPersonLastName: '',
  contactPersonEmail: '',
};

export const TenantRegistrationLocation = ({
  handleBack,
  handleNext,
  finalLocations,
}: {
  handleBack: any;
  handleNext: any;
  finalLocations: any;
  setFinalLocations: any;
}) => {
  const id = getUserAI();
  const [allLocations, setAllLocations] = useState(finalLocations);
  const [loading, setLoading] = useState(false);
  const [loader, setLoader] = useState(true);
  const { locationDetails, changeValueLocation } = uerLocationDetails();
  const [formData, setFormData] = useState<FormFields>(initialFormData);
  const { changeValue, reRenderTable } = useAPITrigger();
  const [country] = useState('au');
  const [states, setStates] = useState([]);
  const [errors, setErrors] = useState<Partial<FormFields>>({});

  const { ref: materialRef } = usePlacesWidget({
    apiKey: 'AIzaSyA9xsJVd6WMfGAGFbH4byE_drHFAU-upTg',
    onPlaceSelected: async (place: any) => {
      const businessName = await fetchPlaceDetails(place.place_id);

      populateFields(
        place.address_components,
        place.formatted_address,
        businessName,
      );
      console.log(place, 'place');
    },
    options: {
      types: ['geocode', 'establishment'],
      componentRestrictions: { country },
      fields: [
        'name',
        'address_components',
        'formatted_address',
        'place_id',
        'geometry',
      ],
    },
  });

  interface Industry {
    name: string;
    id: any;
  }

  const industries: Industry[] = [
    { name: 'Technology', id: 1 },
    { name: 'Healthcare', id: 2 },
    { name: 'Finance', id: 3 },
    { name: 'Education', id: 4 },
    { name: 'Construction', id: 5 },
    { name: 'Marketing', id: 6 },
    { name: 'Manufacturing', id: 7 },
    { name: 'Retail', id: 8 },
    { name: 'Legal', id: 9 },
    { name: 'Energy', id: 10 },
    { name: 'Hospitality', id: 11 },
    { name: 'Transportation', id: 12 },
  ];

  const handleDeleteLocation = (id: any) => {
    setLoader(true);
    (async () => {
      try {
        const user = getUserAI();
        const rreponse = await postData(
          'tenant',
          `/api/Tenant/delete-tenant-location`,
          {
            migrateTenantLocationId: '00000000-0000-0000-0000-000000000000',
            modifiedBy: user?.id,
            tenantLocationId: id,
          },
        );
        toast.success('Your location has been deleted successfully.');
        console.log(rreponse);
        // If the location being deleted is the one in edit mode
        if (formData.tenantLocationId === id) {
          // Clear the form and return to add mode
          setFormData(initialFormData);
        }

        changeValue((prev: any) => prev + 1);
      } catch (err) {
        console.error(err);
        toast.success('Something went wrong!');
      } finally {
        setLoader(false);
      }
    })();
  };

  const handleChangeSelect = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;
    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));

    const errors = validateFields({ [fieldName]: value });

    setErrors((prev) => ({
      ...prev,
      ...errors,
    }));
  };

  useEffect(() => {
    const fetchLocation = async () => {
      setLoader(true);

      try {
        const responseLocation: any = await getData(
          'tenant',
          `/api/Tenant/get-location?TenantID=${id?.tenantId}`,
        );
        const activeLocations = responseLocation.filter(
          (location: any) => !location.isArchived,
        );
        setAllLocations(activeLocations);
        setLoader(false);
      } catch (err: any) {
        console.error(err);
        if (err?.response?.status === 404) {
          setAllLocations([]);
          setLoader(false);
        }
      }
    };

    fetchLocation();
  }, [reRenderTable]);

  useEffect(() => {
    if (locationDetails !== null) {
      const merged = {
        ...initialFormData,
        ...locationDetails, // locationDetails will overwrite the initial values
      };
      setFormData(merged);
    }
  }, [locationDetails, reRenderTable]);

  useEffect(() => {
    const fetchLookups = async () => {
      try {
        const responseLookup: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=E61B0F32-5234-4D03-9256-01F88E67AD7B', //3
        );
        setStates(responseLookup);
        setLoader(false);
      } catch (err: any) {
        console.error(err);
        if (err?.response?.status === 404) {
          setLoader(false);
          setStates([]);
        }
      }
    };
    fetchLookups();
  }, [reRenderTable]);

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

    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: processedValue,
    }));

    const errors = validateFields({ [fieldName]: value });

    setErrors((prev) => ({
      ...prev,
      ...errors,
    }));
  };

  const FieldValidationMap: Record<string, keyof typeof FieldValidators> = {
    locationName: 'locationName',
    contactPersonName: 'name',
    LastName: 'name',
    addressLine1: 'address',
    addressLine2: 'address',
    city: 'suburb',
  };

  const validateFields = (
    data: Partial<FormFields>,
    validateAll: boolean = false,
  ): Partial<FormFields> => {
    const newErrors: Partial<FormFields> = {};

    const fieldsToValidate: (keyof FormFields)[] = validateAll
      ? [
          'locationName',
          'contactPersonEmail',
          'contactPersonFirstName',
          'contactPersonLastName',
          'locationCapacity',
          'contactPersonPhone',
          'addressLine1',
          'state',
          'city',
          'postalCode',
        ]
      : (Object.keys(data) as (keyof FormFields)[]);

    fieldsToValidate.forEach((field) => {
      const value = data[field] || '';
      let errorMessage = '';

      switch (field) {
        case 'locationName':
          if (!(value ?? '').trim())
            errorMessage = Messages.LOCATION_SETUP.locationName.required;
          break;

        case 'contactPersonEmail':
          if (!value) {
            errorMessage = Messages.LOCATION_SETUP.contactEmail.required;
          } else if (!Regex.email.test(value)) {
            errorMessage = Messages.LOCATION_SETUP.contactEmail.invalid;
          }
          break;

        case 'contactPersonFirstName':
          if (!(value ?? '').trim())
            errorMessage = Messages.LOCATION_SETUP.contactFirstName.required;
          break;

        case 'contactPersonLastName':
          if (!(value ?? '').trim())
            errorMessage = Messages.LOCATION_SETUP.contactLastName.required;
          break;

        case 'locationCapacity':
          if (value) {
            const numberValue = Number(value);
            if (isNaN(numberValue) || numberValue < 1) {
              errorMessage = Messages.LOCATIONS.locationCapacity.minValue; // e.g. "Capacity must be greater than 0"
            } else if (numberValue > 55555) {
              errorMessage = Messages.LOCATIONS.locationCapacity.maxValue; // e.g. "Capacity cannot exceed 55555"
            }
          }
          break;
        case 'contactPersonPhone':
          const errorPhone = validateAustralianMobile(
            value,
            Messages.LOCATION_SETUP.contactMobile.required,
            Messages.LOCATION_SETUP.contactMobile.invalid,
            true,
          );
          if (errorPhone) {
            errorMessage = errorPhone;
          }

          // if (!value) {
          //   errorMessage = Messages.LOCATION_SETUP.contactMobile.required;
          // }

          //  else if (!/^04\d{2} \d{3} \d{3}$/.test(value)) {
          //   errorMessage = Messages.LOCATION_SETUP.contactMobile.invalid;
          // }
          break;

        case 'addressLine1':
          if (!(value ?? '').trim())
            errorMessage = Messages.LOCATION_SETUP.addressLine1.required;
          break;

        case 'city':
          if (!(value ?? '').trim()) {
            errorMessage = Messages.LOCATION_SETUP.suburb.required;
          }
          break;

        case 'state':
          if (!value) errorMessage = Messages.LOCATION_SETUP.state.required;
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
      }

      if (!errorMessage && FieldValidationMap[field]) {
        const patternKey = FieldValidationMap[field];
        const charError = getCharacterValidationMessage(value, patternKey);
        if (charError) errorMessage = charError;
      }
      newErrors[field] = errorMessage || '';
    });

    return newErrors;
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = Math.max(0, parseInt(e.target.value))
      .toString()
      .slice(0, 4);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log(Object.values(formData));
    if (
      allLocations.length > 0 &&
      Object.values(formData).every((value) => value === '' || value === null)
    ) {
      handleNext();
    } else {
      const isDuplicateAddress = allLocations.some(
        (location: any) =>
          location.addressLine1.trim().toLowerCase() ===
            formData.addressLine1.trim().toLowerCase() &&
          location.addressLine2.trim().toLowerCase() ===
            formData.addressLine2.trim().toLowerCase(),
      );

      // if (isDuplicateAddress && !formData.tenantLocationId) {
      //   toast.error(
      //     'This Address is already exists. Please enter a different address.',
      //   );
      //   return;
      // }

      const errors = validateFields(formData, true);
      setErrors(errors);

      const hasErrors = Object.values(errors).some((msg) => msg);
      if (hasErrors) {
        toast.error('Please fill in all required fields.');
        return;
      }

      setLoading(true);

      (async () => {
        try {
          const resposne: any = await postData(
            'tenant',
            `/api/Tenant/save-location`,
            {
              tenantLocationId:
                formData.tenantLocationId.length === 0
                  ? '00000000-0000-0000-0000-000000000000'
                  : formData.tenantLocationId,
              tenantId: id?.tenantId,
              lattitude: formData.latitude,
              longitude: formData.longitude,
              addressLine1: formData.addressLine1.trim(),
              addressLine2: formData.addressLine2.trim(),
              city: formData.city.trim(),
              state: formData.state,
              country: 'Australia',
              postalCode: formData.postalCode,
              locationCapacity: formData.locationCapacity,
              status: 1,
              createdBy: id?.id,
              modifiedBy: id?.id,
              locationName: formData.locationName.trim(),
              industry: formData.industry,
              contactPersonFirstName: formData.contactPersonFirstName.trim(),
              contactPersonLastName: formData.contactPersonLastName.trim(),
              ContactPersonEmail: formData.contactPersonEmail.trim(),
              ContactPersonPhone: formData.contactPersonPhone,
            },
          );
          console.log(formData.tenantLocationId, 'response');
          toast.success(
            `${
              formData.tenantLocationId
                ? 'The location has been updated successfully.'
                : 'The new location has been created successfully.'
            }`,
          );

          changeValue((prev: any) => prev + 1);
          setLoading(false);
          if (locationDetails) changeValueLocation(initialFormData);
          handleNext();
        } catch (err) {
          console.log(err);
          setLoading(false);
          toast.error('Something went wrong!');
        }
      })();
    }
    // }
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

      const errors = validateFields(updatedFormData);

      setErrors((prev) => ({
        ...prev,
        ...errors,
      }));

      return newFormData;
    });
  }

  const handleEditClick = (value: FormFields) => {
    const mergedData = {
      ...initialFormData,
      ...value, // this will overwrite defaults with provided values
    };

    setFormData(mergedData);
    const validationErrors = validateFields(mergedData, true);
    setErrors(validationErrors);
  };

  const allStateOptions = states.map((s: any) => ({
    label: s.name,
    value: s.name,
  }));

  const allindustriesOptions = industries.map((s: any) => ({
    label: s.name,
    value: s.name,
  }));

  return (
    <Box>
      <div>
        <div>
          <h5 className="mb-3 mt-12 block">Business Location</h5>
          <div className="tenant-added-location">
            <div className="tenant-added-location-inner mb-5">
              Added Location
            </div>
            {loader ? (
              <Spinner className="m-auto" size="lg" />
            ) : allLocations.length === 0 ? (
              <span>No Location Data</span>
            ) : (
              allLocations.map((value: any, index: any) => {
                return (
                  <div key={index} className="tenant-locationnames">
                    <div className="tenant-location-innernames">
                      <div className="tenant-location-content">
                        <h5>{value.locationName}</h5>
                        <p>
                          {`${value.addressLine1}, ${value.addressLine2}, ${value.city}, ${value.state}, ${value.postalCode}`}
                        </p>
                      </div>
                      <div className="tenant-location-edit flex">
                        {index !== 0 && (
                          // <Link to="" className="link">
                          //   Set as Primary Location
                          // </Link>
                          <p style={{ color: '#01ADEF' }}>
                            Set as Default Location
                          </p>
                        )}
                        <button
                          className="btn btn-outline-dark btn-small"
                          onClick={() => handleEditClick(value)}
                        >
                          <img alt="edit-icon" src={EditIcon} />
                          <span>Edit</span>
                        </button>

                        {index === 0 ? (
                          <button
                            disabled
                            className="disabled btn btn-outline-dark btn-small"
                          >
                            <span>Default</span>
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              handleDeleteLocation(value.tenantLocationId)
                            }
                            className="btn btn-outline-danger btn-small"
                          >
                            <img src={deleteIcon} alt="#delete-icon" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
        <hr className="mt-7" />
        <h5 className="mb-3 mt-7 block">
          {formData?.tenantLocationId
            ? `Edit Existing  Location: ${formData?.locationName || 'Business'}`
            : 'Add a New Business Location'}
        </h5>

        <div className="tenant-location-section">
          <div className="form-group">
            <label htmlFor="business-search" className="form-label">
              Search your Business Address
            </label>
            <TextField
              fullWidth
              placeholder="Search Locations"
              type="text"
              color="info"
              inputRef={materialRef}
              size="small"
              name="locationName"
              // value={formData.locationName}
              // onChange={handleChange}
              // error={!!errors.locationName}
              // helperText={errors.locationName}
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
                <InformationTooltipIcon
                  title="Enter Location Name"
                  labelName="Location Name"
                />
                <TextField
                  fullWidth
                  type="email"
                  color="info"
                  autoComplete="false"
                  placeholder="Enter location name"
                  size="small"
                  name="locationName"
                  inputProps={{ maxLength: 30 }}
                  value={formData.locationName}
                  onChange={handleChange}
                  error={!!errors.locationName}
                  helperText={errors.locationName}
                  slotProps={{
                    input: {
                      inputProps: {
                        maxLength: FieldLimits.locationName,
                      },
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={LocationNameIcon} />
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
                <InformationTooltipIcon
                  title="Enter Address Line 1"
                  labelName="Address Line 1"
                />
                <TextField
                  type="email"
                  color="info"
                  autoComplete="false"
                  placeholder="Enter building, street name etc..."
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
                      autoComplete: 'new-password',
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <InformationTooltipWithoutAsterisk
                  labelName="Address Line 2"
                  title="Enter Address Line 2"
                />
                <TextField
                  type="text"
                  color="info"
                  autoComplete="false"
                  placeholder="Enter landmark, near by location etc..."
                  size="small"
                  name="addressLine2"
                  value={formData.addressLine2}
                  onChange={handleChange}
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
                  error={!!errors.addressLine2}
                  helperText={errors.addressLine2}
                />
              </div>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <InformationTooltipIcon
                  title="Enter Suburb"
                  labelName="Suburb"
                />
                <TextField
                  placeholder="Enter suburb"
                  type="text"
                  color="info"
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
                          <img alt="micro" src={LocationNameIcon} />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <InformationTooltipIcon title="Enter State" labelName="State" />
                {allStateOptions.length ? (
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
                ) : (
                  <SearchableSelect
                    name="state"
                    options={[{ value: '', label: '' }]}
                    value=""
                    onChange={() => {}}
                    disabled={true}
                    placeholder="Select State"
                    searchConfig={{
                      placeholder: 'Search state',
                    }}
                  />
                )}

                {errors.state && (
                  <FormHelperText sx={{ color: '#d32f2f' }}>
                    {errors.state}
                  </FormHelperText>
                )}
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <InformationTooltipIcon
                  title="Enter postcode"
                  labelName="Postcode"
                />
                <TextField
                  type="number"
                  color="info"
                  autoComplete="false"
                  placeholder="Enter postcode"
                  size="small"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  onInput={handleInput}
                  error={!!errors.postalCode}
                  helperText={errors.postalCode}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={PostalCodeIcon} />
                        </InputAdornment>
                      ),
                      // inputProps: {
                      //   maxLength: 4,
                      // },
                      autoComplete: 'new-password',
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <InformationTooltipWithoutAsterisk
                  labelName="Location Capacity"
                  title="Enter Location Capacity"
                />
                <TextField
                  type="text"
                  inputProps={{ maxLength: 30 }}
                  color="info"
                  autoComplete="false"
                  placeholder="Enter location capacity"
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
                    if (!/^\d+$/.test(paste) || (current + paste).length > 5) {
                      e.preventDefault();
                      // toast.warning('Please paste up to 5 digits only');
                    }
                  }}
                  error={!!errors.locationCapacity}
                  helperText={errors.locationCapacity}
                  slotProps={{
                    input: {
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
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <InformationTooltipWithoutAsterisk
                  labelName="Industry"
                  title="Enter Industry"
                />
                <SearchableSelect
                  name="industry"
                  options={allindustriesOptions}
                  value={formData.industry}
                  onChange={handleChangeSelect}
                  error={!!errors.industry}
                  placeholder="Select Industry"
                  required={false}
                  searchConfig={{
                    placeholder: 'Search industry',
                  }}
                />

                {/* {errors.industry && (
                  <div
                    style={{
                      color: '#d32f2f',
                      fontSize: '12px',
                      fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
                      marginTop: '5px',
                      lineHeight: '20px',
                    }}
                  >
                    {errors.industry}
                  </div>
                )} */}
              </div>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <InformationTooltipIcon
                  title="Enter First Name"
                  labelName="Contact Person First Name"
                />
                <TextField
                  type="text"
                  color="info"
                  autoComplete="false"
                  placeholder="Enter first name"
                  size="small"
                  name="contactPersonFirstName"
                  value={formData.contactPersonFirstName}
                  onChange={handleChange}
                  error={!!errors.contactPersonFirstName}
                  helperText={errors.contactPersonFirstName}
                  slotProps={{
                    input: {
                      inputProps: { maxLength: FieldLimits.firstName },
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="icon" src={userIcon} />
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
                <InformationTooltipIcon
                  title="Enter Last Name"
                  labelName="Contact Person Last Name"
                />
                <TextField
                  type="text"
                  color="info"
                  autoComplete="false"
                  placeholder="Enter last name"
                  size="small"
                  name="contactPersonLastName"
                  value={formData.contactPersonLastName}
                  onChange={handleChange}
                  error={!!errors.contactPersonLastName}
                  helperText={errors.contactPersonLastName}
                  slotProps={{
                    input: {
                      inputProps: { maxLength: FieldLimits.lastName },
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="icon" src={userIcon} />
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
                <InformationTooltipIcon
                  title="Enter Contact Person Email Address"
                  labelName="Contact Person Email Address"
                />
                <TextField
                  type="email"
                  color="info"
                  autoComplete="false"
                  placeholder="Enter contact person email address"
                  size="small"
                  name="contactPersonEmail"
                  value={formData.contactPersonEmail}
                  onChange={handleChange}
                  error={!!errors.contactPersonEmail}
                  helperText={errors.contactPersonEmail}
                  slotProps={{
                    input: {
                      inputProps: {
                        maxLength: FieldLimits.email,
                      },
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={IconEmail} />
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
                <InformationTooltipIcon
                  title="Enter your Mobile Number"
                  labelName="Mobile Number"
                />
                <PhoneInputField
                  name="contactPersonPhone"
                  value={formData.contactPersonPhone}
                  onChange={({ target }) =>
                    handleChange({
                      target,
                    } as React.ChangeEvent<HTMLInputElement>)
                  }
                  placeholder="06 9876 5432"
                  error={errors.contactPersonPhone}
                  icon={contactphoneIcon}
                  disabled={loading}
                />
              </div>
            </Grid>
          </Grid>
        </div>
      </div>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '10px',
          gap: 1, // spacing between checkbox/label and tooltip
        }}
      >
        <FormControlLabel
          control={
            <Checkbox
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
              // checked={hasSplitHours}
              // onChange={(e) => setHasSplitHours(e.target.checked)}
            />
          }
          label="Set as Default Location"
          sx={{ margin: 0 }} // remove default margin to align with tooltip
        />

        <Tooltip title="Set your default location" arrow>
          <span
            style={{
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
      </Box>

      <div className="btn-column device-sticky-btn">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
            <div className="btn-container btn-gap flex">
              <Button
                className="btn btn-dark hover:bg-black"
                onClick={handleBack}
              >
                Back
              </Button>
              <Button className="btn btn-primary" onClick={handleSubmit}>
                {loading ? (
                  <CircularProgress
                    className={classes.circularProgress}
                    size={20}
                  />
                ) : (
                  'Save & Next'
                )}
              </Button>
            </div>
          </Grid>
        </Grid>
      </div>
    </Box>
  );
};