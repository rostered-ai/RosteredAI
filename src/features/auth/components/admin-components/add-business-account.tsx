/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable import/order */
import {
  Box,
  Button,
  CircularProgress,
  FormHelperText,
  Grid2 as Grid,
  InputAdornment,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
} from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { usePlacesWidget } from 'react-google-autocomplete';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import 'react-toastify/dist/ReactToastify.css';
import {
  API_BASE_URL,
  getData,
  postDataWithFormData,
} from '@/services/apiservices';

import FilterCaret from '../../../../assets/FilterCaret.svg';
import GoogleMapsIcon from '../../../../assets/GoogleMapsIcon.svg';
// eslint-disable-next-line import/order, import/no-unresolved
import IconEmail from '../../../../assets/IconEmail.svg';
// eslint-disable-next-line import/no-unresolved
import MapIcon from '../../../../assets/mapIcon.svg';
import PostalCodeIcon from '../../../../assets/PostalCodeIcon.svg';
// eslint-disable-next-line import/no-unresolved
import SuburbIcon from '../../../../assets/suburbIcon.svg';
import userLogo from '../../../../assets/userLogo.svg';
import LocationIcon from '../../../../assets/LocationIconNav.svg';

import 'react-phone-input-2/lib/style.css';
import contactphoneIcon from '../../../../assets/contactphoneIcon.svg';

import { useBusinessAccountDetails } from '../staff-components/reuseablestores';
import Slider from '../tenant-components/slidertenantimages';

import classes from './BusinessAccountAdd.module.css';

// eslint-disable-next-line import/order
import { getAdminAI } from '@/lib/auth';
import InfoTooltip from '@/components/ui/tooltip/tooltip';
import Messages from '@/constants/messages';
import { LogoUploader } from '@/components/ui/logo-uploader';
import Regex from '@/utils/regex';
import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';
import { fetchPlaceDetails, validateAustralianMobile } from '@/utils/utility';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { FieldLimits } from '@/constants/fieldLimits';
import {
  FieldValidators,
  getCharacterValidationMessage,
} from '@/utils/fieldPatterns';

interface FormFields {
  businessName: string;
  businessEmail: string;
  businessPhone: string | null;
  contactPersonName: string;
  contactPersonLastName: string;
  contactPersonEmail: string;
  contactPersonMobile: string;
  imageFile: string | null;
  postalCode: string;
  state: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  logo: string;
  tentantId: any;
}

export const AddBusinessAccount = () => {
  const [loading, setLoading] = useState(false);
  const id = getAdminAI();
  const [states, setStates] = useState([]);
  const [country] = useState('au');
  const [imageFile, setImageFile] = useState<File | null>();
  const [imgUrl, setImageUrl] = useState<string | null>();
  const { buisnessAccountDetails, changeBusinessAccountDetails } =
    useBusinessAccountDetails();
  const [formData, setFormData] = useState<FormFields>({
    businessName: '',
    businessEmail: '',
    businessPhone: '',
    contactPersonName: '',
    contactPersonLastName: '',
    contactPersonEmail: '',
    contactPersonMobile: '',
    phoneNumber: '',
    imageFile: '',
    postalCode: '',
    state: '',
    addressLine1: '',
    addressLine2: '',
    logo: '',
    city: '',
    tentantId: '00000000-0000-0000-0000-000000000000',
  });
  const navigate = useNavigate();
  const { ref: materialRef } = usePlacesWidget({
    apiKey: 'AIzaSyA9xsJVd6WMfGAGFbH4byE_drHFAU-upTg',
    onPlaceSelected: async (place: any) => {
      const businessName = await fetchPlaceDetails(place?.place_id);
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
  const handleChangeSelect = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));

    validateField(fieldName, value);
  };

  useEffect(() => {
    if (buisnessAccountDetails) {
      console.log(buisnessAccountDetails, 'buisene');
      setFormData({
        businessName: buisnessAccountDetails?.tenantName ?? '',
        businessEmail: buisnessAccountDetails?.emailAddress ?? '',
        businessPhone: buisnessAccountDetails?.phoneNumber ?? '61',
        contactPersonName: buisnessAccountDetails?.contactPersonName ?? '',
        contactPersonLastName:
          buisnessAccountDetails?.contactPersonLastName ?? '',
        contactPersonEmail: buisnessAccountDetails?.contactPersonEmail ?? '',
        contactPersonMobile:
          buisnessAccountDetails?.contactPersonMobile ?? '61',
        phoneNumber: buisnessAccountDetails?.phoneNumber,
        imageFile: buisnessAccountDetails?.logo,
        postalCode: buisnessAccountDetails?.postalCode ?? '',
        state: buisnessAccountDetails?.state ?? '',
        addressLine1: buisnessAccountDetails?.addressLine1 ?? '',
        addressLine2: buisnessAccountDetails?.addressLine2 ?? '',
        logo: buisnessAccountDetails?.profileImage,
        city: buisnessAccountDetails?.city ?? '',
        tentantId: buisnessAccountDetails?.tenantId.toString(),
      });
    }
  }, [buisnessAccountDetails]);

  useEffect(() => {
    (async () => {
      try {
        const responseLookup: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=E61B0F32-5234-4D03-9256-01F88E67AD7B', //3
        );
        setStates(responseLookup);
      } catch (err: any) {
        if (err?.response?.status === 404) {
          setStates([]);
        }
        console.log(err);
      }
    })();
  }, []);

  const [errors, setErrors] = useState<Partial<FormFields>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));

    validateField(fieldName, value);
  };

  const FieldValidationMap: Record<string, keyof typeof FieldValidators> = {
    businessName: 'name',
    contactPersonName: 'name',
    contactPersonLastName: 'name',
    addressLine1: 'address',
    addressLine2: 'address',
    city: 'suburb',
  };

  const validateField = (name: keyof FormFields, value: string) => {
    let errorMessage = '';

    switch (name) {
      case 'businessName':
        if (!(value ?? '').trim()) {
          errorMessage = Messages.BUSINESS_PROFILE.businessName.required;
        }
        break;
      case 'businessEmail':
        if (!value) {
          errorMessage = Messages.BUSINESS_PROFILE.businessEmail.required;
        } else if (!Regex.email.test(value)) {
          errorMessage = Messages.BUSINESS_PROFILE.businessEmail.invalid;
        }
        break;
      case 'phoneNumber':
        const errorPhone = validateAustralianMobile(
          value,
          Messages.BUSINESS_PROFILE.businessPhone.required,
          Messages.BUSINESS_PROFILE.businessPhone.invalid,
          true,
        );
        if (errorPhone) {
          errorMessage = errorPhone;
        }

        break;
      case 'contactPersonName':
        if (!(value ?? '').trim()) {
          errorMessage = Messages.BUSINESS_PROFILE.firstName.required;
        }
        break;
      case 'contactPersonLastName':
        if (!(value ?? '').trim()) {
          errorMessage = Messages.BUSINESS_PROFILE.lastName.required;
        }
        break;
      case 'contactPersonEmail':
        if (!value) {
          errorMessage = Messages.BUSINESS_PROFILE.email.required;
        } else if (!Regex.email.test(value)) {
          errorMessage = Messages.BUSINESS_PROFILE.email.invalid;
        }
        break;
      case 'contactPersonMobile':
        const errorMobile = validateAustralianMobile(
          value,
          Messages.BUSINESS_PROFILE.phone.required,
          Messages.BUSINESS_PROFILE.phone.invalid,
        );
        if (errorMobile) {
          errorMessage = errorMobile;
        }

        break;
      case 'addressLine1':
        if (!(value ?? '').trim()) {
          errorMessage = Messages.BUSINESS_PROFILE.addressLine1.required;
        }
        break;
      case 'state':
        if (!value) errorMessage = Messages.BUSINESS_PROFILE.state.required;
        break;
      case 'city':
        if (!(value ?? '').trim()) {
          errorMessage = Messages.BUSINESS_PROFILE.suburb.required;
        }
        break;
      case 'postalCode':
        if (!value) {
          errorMessage = Messages.BUSINESS_PROFILE.postcode.required;
        } else if (!Regex.postalCode.test(value)) {
          errorMessage = Messages.LOCATION_SETUP.postalCode.invalid;
        } else if (isNaN(Number(value))) {
          errorMessage = Messages.LOCATION_SETUP.postalCode.invalid;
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

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: errorMessage,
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

    // Validate each updated field
    Object.entries(updatedFormData).forEach(([key, value]) => {
      validateField(key as keyof FormFields, value as string);
    });
  }

  const handleSubmit = (e: any) => {
    e.preventDefault();

    const newErrors: Partial<FormFields> = {};
    const fieldsToValidate: (keyof FormFields)[] = [
      'businessName',
      'businessEmail',
      'phoneNumber',
      'contactPersonEmail',
      'contactPersonName',
      'contactPersonLastName',
      'contactPersonMobile',
      'addressLine1',
      'city',
      'state',
      'postalCode',
    ];

    fieldsToValidate.forEach((field) => {
      const value = formData[field];
      let errorMessage = '';

      switch (field) {
        case 'businessName':
          if (!(value ?? '').trim()) {
            errorMessage = Messages.BUSINESS_PROFILE.businessName.required;
          }
          break;
        case 'businessEmail':
          if (!value) {
            errorMessage = Messages.BUSINESS_PROFILE.businessEmail.required;
          } else if (!Regex.email.test(value)) {
            errorMessage = Messages.BUSINESS_PROFILE.businessEmail.invalid;
          }
          break;
        case 'phoneNumber':
          const errorPhone = validateAustralianMobile(
            value,
            Messages.BUSINESS_PROFILE.businessPhone.required,
            Messages.BUSINESS_PROFILE.businessPhone.invalid,
            true,
          );
          if (errorPhone) {
            errorMessage = errorPhone;
          }

          // if (!value) {
          //   errorMessage = Messages.BUSINESS_PROFILE.businessPhone.required;
          // }
          //  else if (!/^\+\d{12}$/.test(value)) {
          //   errorMessage = Messages.BUSINESS_PROFILE.businessPhone.invalid;
          // }
          break;
        case 'contactPersonName':
          if (!(value ?? '').trim()) {
            errorMessage = Messages.BUSINESS_PROFILE.firstName.required;
          }
          break;
        case 'contactPersonLastName':
          if (!(value ?? '').trim()) {
            errorMessage = Messages.BUSINESS_PROFILE.lastName.required;
          }
          break;
        case 'contactPersonEmail':
          if (!value) {
            errorMessage = Messages.BUSINESS_PROFILE.email.required;
          } else if (!Regex.email.test(value)) {
            errorMessage = Messages.BUSINESS_PROFILE.email.invalid;
          }
          break;
        case 'contactPersonMobile':
          const errorMobile = validateAustralianMobile(
            value,
            Messages.BUSINESS_PROFILE.phone.required,
            Messages.BUSINESS_PROFILE.phone.invalid,
          );
          if (errorMobile) {
            errorMessage = errorMobile;
          }
          break;
        case 'addressLine1':
          if (!(value ?? '').trim()) {
            errorMessage = Messages.BUSINESS_PROFILE.addressLine1.required;
          }
          break;
        case 'state':
          if (!value) errorMessage = Messages.BUSINESS_PROFILE.state.required;
          break;
        case 'city':
          if (!(value ?? '').trim()) {
            errorMessage = Messages.BUSINESS_PROFILE.suburb.required;
          }
          break;
        case 'postalCode':
          if (!value) {
            errorMessage = Messages.BUSINESS_PROFILE.postcode.required;
          } else if (!Regex.postalCode.test(value)) {
            errorMessage = Messages.LOCATION_SETUP.postalCode.invalid;
          } else if (isNaN(Number(value))) {
            errorMessage = Messages.LOCATION_SETUP.postalCode.invalid;
          }
          break;
        default:
          break;
      }

      if (!errorMessage && FieldValidationMap[field]) {
        const patternKey = FieldValidationMap[field];
        const charError = getCharacterValidationMessage(value, patternKey);
        if (charError) errorMessage = charError;
      }

      if (errorMessage) newErrors[field] = errorMessage;
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error('Please fill in all required fields.');
      return;
    }

    (async () => {
      setLoading(true);
      const formDataInput = new FormData();

      formDataInput.append('CreatedBy', id?.id?.toString() ?? '');

      if (imageFile) {
        formDataInput.append('Image', imageFile);
      }

      formDataInput.append('TenantId', formData.tentantId ?? '');
      formDataInput.append('TenantName', formData.businessName.trim() ?? '');
      formDataInput.append('EmailAddress', formData.businessEmail.trim() ?? '');
      formDataInput.append('PhoneNumber', formData.phoneNumber ?? '');
      formDataInput.append(
        'ContactPersonName',
        formData.contactPersonName.trim() ?? '',
      );
      formDataInput.append(
        'ContactPersonLastName',
        formData.contactPersonLastName.trim() ?? '',
      );
      formDataInput.append(
        'ContactPersonEmail',
        formData.contactPersonEmail.trim() ?? '',
      );
      formDataInput.append(
        'ContactPersonMobile',
        formData.contactPersonMobile ?? '',
      );
      formDataInput.append('AddressLine1', formData.addressLine1.trim() ?? '');
      formDataInput.append('AddressLine2', formData.addressLine2.trim() ?? '');
      formDataInput.append('City', formData.city.trim() ?? '');
      formDataInput.append('State', formData.state ?? '');
      formDataInput.append('Country', 'Australia');
      formDataInput.append('PostalCode', formData.postalCode ?? '');
      formDataInput.append('Status', '1');
      formDataInput.append('ModifiedBy', id?.id?.toString() ?? '');

      formDataInput.append('CreatedBy', id?.id?.toString() ?? '');

      console.log(Array.from(formDataInput.entries()));
      try {
        const response: any = await postDataWithFormData(
          'tenant',
          `/api/Tenant`,
          formDataInput,
          { 'Content-Type': 'multipart/form-data' },
        );

        if (response === -1) {
          toast.error('Tenant Email Address Exists.');
          setLoading(false);
        } else if (response === -2) {
          toast.error('User Email Address Exists.');
          setLoading(false);
        } else if (response === -3) {
          toast.error(
            'This phone number is already registered with another tenant. Please choose a different phone number.',
          );
        } else if (response === -4) {
          toast.error(
            'This mobile number is already registered with another tenant. Please choose a different mobile number.',
          );
        } else {
          console.log(response, 'response');
          toast.success(
            `Business Successfully ${buisnessAccountDetails?.contactPersonLastName ? 'Updated' : 'Added'}!`,
          );
          localStorage.removeItem('selectedBusinessId');
          navigate('/admin/manage-organisation');
        }
      } catch (err) {
        toast.error('Something went wrong!');
      } finally {
        setLoading(false);
      }
    })();
  };

  const handleButtonClick = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setImageFile(file);
      setImageUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = Math.max(0, parseInt(e.target.value))
      .toString()
      .slice(0, 4);
  };

  const handleRemoveProfilePic = () => {
    const existingData = { ...formData };
    setFormData({ ...existingData, logo: '' });
    setImageUrl('');
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;
    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));

    validateField(fieldName, value);
  };

  useEffect(() => {
    const storedId = localStorage.getItem('selectedBusinessId');
    if (storedId) {
      fetchBusinessData(storedId);
    }
  }, []);

  const fetchBusinessData = async (businessId: string) => {
    try {
      const response = await getData(
        'tenant',
        `/api/Tenant/get-tenant?ID=${businessId}`,
      );

      if (response) {
        changeBusinessAccountDetails(response as any);
      } else {
        changeBusinessAccountDetails(null);
      }
    } catch (err) {
      console.error('Failed to fetch tenant data:', err);
    }
  };

  const allStateOptions = states.map((s: any) => ({
    label: s.name,
    value: s.name,
  }));

  return (
    <Box>
      <div className="inner-page-title" style={{ backgroundColor: 'white' }}>
        <h3>
          {buisnessAccountDetails?.tenantName ? 'Edit' : 'Add'} Business Account
        </h3>
      </div>
      <div className="inner-page-container -mt-10 flex">
        <div className="content-area">
          <div className="inner-form ">
            <div className="form-container has-sticky-btn">
              <div className="inner-form-section">
                <h5 className="inner-form-title mb-3">Business Information</h5>
                <Grid
                  container
                  rowSpacing={1}
                  columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                >
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        Business Name<span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Enter Business Name" />
                      </label>
                      <TextField
                        placeholder="Enter business name"
                        type="text"
                        color="info"
                        size="small"
                        name="businessName"
                        value={formData.businessName}
                        onChange={handleChange}
                        disabled={loading}
                        error={!!errors.businessName}
                        helperText={errors.businessName}
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">
                                <img alt="micro" src={userLogo} />
                              </InputAdornment>
                            ),
                            inputProps: {
                              maxLength: FieldLimits.tenantName,
                            },
                          },
                        }}
                      />
                    </div>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        Business Email Address
                        <span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Enter  Business Email Address" />
                      </label>
                      <TextField
                        type="email"
                        color="info"
                        autoComplete="false"
                        placeholder="info@businessname.com"
                        size="small"
                        name="businessEmail"
                        value={formData.businessEmail}
                        onChange={handleChange}
                        disabled={loading}
                        error={!!errors.businessEmail}
                        helperText={errors.businessEmail}
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">
                                <img alt="micro" src={IconEmail} />
                              </InputAdornment>
                            ),
                            inputProps: {
                              maxLength: FieldLimits.email,
                            },
                          },
                        }}
                      />
                    </div>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        Business Phone Number
                        <span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Enter Business Phone Numberr" />
                      </label>

                      <PhoneInputField
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={({ target }) =>
                          handlePhoneChange({
                            target,
                          } as React.ChangeEvent<HTMLInputElement>)
                        }
                        placeholder="(0X) XXXX XXXX"
                        error={errors.phoneNumber}
                        icon={contactphoneIcon}
                        disabled={loading}
                      />
                    </div>
                  </Grid>
                </Grid>
              </div>
              <div
                className={`inner-form-section ${errors.phoneNumber && 'mt-3'}`}
              >
                <h5 className="inner-form-title mb-3">
                  Contact Person Details
                </h5>
                <Grid
                  container
                  rowSpacing={1}
                  columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                >
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        First Name<span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Enter First Name" />
                      </label>
                      <TextField
                        placeholder="Enter your first name"
                        type="text"
                        color="info"
                        size="small"
                        name="contactPersonName"
                        value={formData.contactPersonName}
                        onChange={handleChange}
                        disabled={loading}
                        error={!!errors.contactPersonName}
                        helperText={errors.contactPersonName}
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">
                                <img alt="micro" src={userLogo} />
                              </InputAdornment>
                            ),
                            inputProps: {
                              maxLength: FieldLimits.firstName,
                            },
                          },
                        }}
                      />
                    </div>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        Last Name<span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Enter Last Name" />
                      </label>
                      <TextField
                        placeholder="Enter your last name"
                        type="text"
                        color="info"
                        size="small"
                        name="contactPersonLastName"
                        value={formData.contactPersonLastName}
                        onChange={handleChange}
                        disabled={loading}
                        error={!!errors.contactPersonLastName}
                        helperText={errors.contactPersonLastName}
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">
                                <img alt="micro" src={userLogo} />
                              </InputAdornment>
                            ),
                            inputProps: {
                              maxLength: FieldLimits.lastName,
                            },
                          },
                        }}
                      />
                    </div>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        Email Address
                        <span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Enter Email Address" />
                      </label>
                      <TextField
                        type="email"
                        color="info"
                        autoComplete="false"
                        placeholder="Enter email address"
                        size="small"
                        name="contactPersonEmail"
                        value={formData.contactPersonEmail}
                        onChange={handleChange}
                        disabled={loading}
                        error={!!errors.contactPersonEmail}
                        helperText={errors.contactPersonEmail}
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">
                                <img alt="micro" src={IconEmail} />
                              </InputAdornment>
                            ),
                            inputProps: {
                              maxLength: FieldLimits.email,
                            },
                          },
                        }}
                      />
                    </div>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        Mobile Number
                        <span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Enter Mobile Number" />
                      </label>

                      <PhoneInputField
                        name="contactPersonMobile"
                        value={formData.contactPersonMobile}
                        onChange={({ target }) =>
                          handlePhoneChange({
                            target,
                          } as React.ChangeEvent<HTMLInputElement>)
                        }
                        placeholder="04XX XXX XXX"
                        error={errors.contactPersonMobile}
                        icon={contactphoneIcon}
                        disabled={loading}
                      />
                    </div>
                  </Grid>
                </Grid>
              </div>
              <LogoUploader
                logoUrl={imgUrl ? imgUrl : formData.logo}
                onUpload={handleButtonClick}
                onRemove={handleRemoveProfilePic}
              />
              <div className="inner-form-section ">
                <h5 className="mb-4">Business Address</h5>
                <Grid
                  container
                  rowSpacing={1}
                  columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                >
                  <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        Search Your Business Address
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
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        Address Line 1 <span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Enter Address Line 1" />
                      </label>
                      <TextField
                        type="email"
                        color="info"
                        autoComplete="false"
                        placeholder="Enter building, street name etc..."
                        size="small"
                        name="addressLine1"
                        value={formData.addressLine1}
                        onChange={handleChange}
                        disabled={loading}
                        error={!!errors.addressLine1}
                        helperText={errors.addressLine1}
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">
                                <img alt="micro" src={LocationIcon} />
                              </InputAdornment>
                            ),
                            inputProps: {
                              maxLength: FieldLimits.addressLine1,
                            },
                          },
                        }}
                      />
                    </div>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        Address Line 2{' '}
                        <InfoTooltip title="Enter Address Line 2" />
                      </label>
                      <TextField
                        type="text"
                        color="info"
                        autoComplete="false"
                        placeholder="Enter landmark, near by location etc..."
                        size="small"
                        name="addressLine2"
                        value={formData.addressLine2}
                        onChange={handleChange}
                        error={!!errors.addressLine2}
                        helperText={errors.addressLine2}
                        disabled={loading}
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">
                                <img alt="micro" src={LocationIcon} />
                              </InputAdornment>
                            ),
                            inputProps: {
                              maxLength: FieldLimits.addressLine2,
                            },
                          },
                        }}
                      />
                    </div>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        Suburb <span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Enter Suburb" />
                      </label>
                      <TextField
                        placeholder="Enter suburb"
                        type="text"
                        color="info"
                        size="small"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        disabled={loading}
                        error={!!errors.city}
                        helperText={errors.city}
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">
                                <img alt="micro" src={SuburbIcon} />
                              </InputAdornment>
                            ),
                            inputProps: {
                              maxLength: FieldLimits.suburb,
                            },
                          },
                        }}
                      />
                    </div>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        State <span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Select State" />
                      </label>

                      <SearchableSelect
                        name="state"
                        options={allStateOptions}
                        value={formData.state || ''}
                        onChange={handleChangeSelect}
                        error={!!errors.state}
                        placeholder="Select State"
                        searchConfig={{
                          placeholder: 'Search state',
                        }}
                      />

                      {errors.state && (
                        <FormHelperText error sx={{ color: '#d32f2f' }}>
                          {errors.state}
                        </FormHelperText>
                      )}
                    </div>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="form-group">
                      <label htmlFor="#business-name" className="form-label">
                        Postcode <span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Enter postcode" />
                      </label>
                      <TextField
                        type="number"
                        color="info"
                        autoComplete="false"
                        placeholder="Enter Postcode"
                        size="small"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleChange}
                        onInput={handleInput}
                        disabled={loading}
                        error={!!errors.postalCode}
                        helperText={errors.postalCode}
                        slotProps={{
                          htmlInput: { maxLength: 30 },
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">
                                <img alt="micro" src={PostalCodeIcon} />
                              </InputAdornment>
                            ),
                          },
                        }}
                      />
                    </div>
                  </Grid>
                </Grid>
              </div>
              <div className="btn-column device-sticky-btn">
                <Grid
                  container
                  rowSpacing={1}
                  columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                >
                  <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                    <div className="btn-container btn-gap flex">
                      <Button
                        className="btn btn-dark"
                        size="large"
                        variant="text"
                        onClick={() => {
                          navigate('/admin/manage-organisation');
                          localStorage.removeItem('selectedBusinessId');
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        className="btn btn-primary"
                        size="large"
                        variant="text"
                        onClick={handleSubmit}
                      >
                        {loading ? (
                          <CircularProgress
                            className={classes.circularProgress}
                            size={20}
                          />
                        ) : (
                          'Submit'
                        )}
                      </Button>
                    </div>
                  </Grid>
                </Grid>
              </div>
            </div>
          </div>
        </div>
        <Slider />
      </div>
    </Box>
  );
};
