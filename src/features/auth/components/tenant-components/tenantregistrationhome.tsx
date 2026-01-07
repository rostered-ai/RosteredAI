import {
  Button,
  CircularProgress,
  FormHelperText,
  Grid2 as Grid,
  InputAdornment,
  SelectChangeEvent,
  TextField,
} from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { usePlacesWidget } from 'react-google-autocomplete';
import { toast } from 'react-toastify';

import { LogoUploader } from '@/components/ui/logo-uploader';
import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { FieldLimits } from '@/constants/fieldLimits';
import Messages from '@/constants/messages';
import {
  getData,
  postData,
  postDataWithFormData,
} from '@/services/apiservices';

import 'react-toastify/dist/ReactToastify.css';
import {
  FieldValidators,
  getCharacterValidationMessage,
} from '@/utils/fieldPatterns';
import Regex from '@/utils/regex';
import { validateAustralianMobile } from '@/utils/utility';

import GoogleMapsIcon from '../../../../assets/GoogleMapsIcon.svg';
// eslint-disable-next-line import/order, import/no-unresolved
import IconEmail from '../../../../assets/IconEmail.svg';
// eslint-disable-next-line import/order
import contactPersonPhoneIcon from '../../../../assets/contactphoneIcon.svg';
// eslint-disable-next-line import/no-unresolved
import LocationNameIcon from '../../../../assets/LocationIconNav.svg';
import PostalCodeIcon from '../../../../assets/PostalCodeIcon.svg';
// eslint-disable-next-line import/no-unresolved
import SuburbIcon from '../../../../assets/suburbIcon.svg';
import userLogo from '../../../../assets/userLogo.svg';
import InformationTooltipIcon, {
  InformationTooltipWithoutAsterisk,
} from '../location-area/updatedAddLocation/InformationTooltipIcon';
import { uerLocationDetails } from '../staff-components/reuseablestores';

import classes from './TenantRegistrationMain.module.css';

// eslint-disable-next-line import/order
import { getUserAI } from '@/lib/auth';

interface FormFields {
  tenantName: string;
  businessEmail: string;
  businessPhone: string;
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
  logo: any;
}

export const TenantRegistrationFormAddAddress = ({
  handleNext,
}: {
  handleBack: any;
  handleNext: any;
}) => {
  const [loading, setLoading] = useState(false);
  const id = getUserAI();
  const [states, setStates] = useState([]);
  const [country] = useState('au');
  const { resetLocationDetails } = uerLocationDetails();

  const [formData, setFormData] = useState<FormFields>({
    tenantName: '',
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
  });

  const { ref: materialRef } = usePlacesWidget({
    apiKey: 'AIzaSyA9xsJVd6WMfGAGFbH4byE_drHFAU-upTg',
    onPlaceSelected: (place: any) => {
      populateFields(place.address_components);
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

    const fieldErrors = validateFields({ [fieldName]: value });
    setErrors((prev) => ({ ...prev, ...fieldErrors }));
  };

  const hasLoaded = useRef(false);

  useEffect(() => {
    if (hasLoaded.current) return;
    hasLoaded.current = true;

    (async () => {
      setLoading(true);
      try {
        const resposne: any = await getData(
          'tenant',
          `/api/Tenant/get-tenant?ID=${id?.tenantId}`,
        );
        const responseLookup: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=E61B0F32-5234-4D03-9256-01F88E67AD7B', //3
        );
        setStates(responseLookup);
        console.log('resposne', resposne);
        setFormData((prev) => ({
          ...prev,
          tenantName: resposne.tenantName ?? prev.tenantName,
          businessEmail: resposne.emailAddress ?? prev.businessEmail,
          businessPhone: resposne.phoneNumber ?? prev.businessPhone,
          contactPersonName:
            resposne.contactPersonName ?? prev.contactPersonName,
          phoneNumber: resposne.phoneNumber ?? prev.phoneNumber,
          contactPersonLastName:
            resposne.contactPersonLastName ?? prev.contactPersonLastName,
          contactPersonEmail:
            resposne.contactPersonEmail ?? prev.contactPersonEmail,
          contactPersonMobile:
            resposne.contactPersonMobile ?? prev.contactPersonMobile,
          imageFile:
            resposne?.files?.length > 0 ? resposne?.files[0]?.blobUrl : null,
          postalCode: resposne.postalCode ?? prev.postalCode,
          state: resposne.state ?? prev.state,
          addressLine1: resposne.addressLine1 ?? prev.addressLine1,
          addressLine2: resposne.addressLine2 ?? prev.addressLine2, // ✅ Won’t override if user updated
          city: resposne.city ?? prev.city,
          // logo: resposne.logo === null ? prev.logo : resposne.logo,
        }));

        setLoading(false);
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

    const fieldErrors = validateFields({ [fieldName]: value });
    setErrors((prev) => ({ ...prev, ...fieldErrors }));
  };

  const FieldValidationMap: Record<string, keyof typeof FieldValidators> = {
    tenantName: 'name',
    contactPersonName: 'name',
    contactPersonLastName: 'name',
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
          'tenantName',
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
        ]
      : (Object.keys(data) as (keyof FormFields)[]);

    fieldsToValidate.forEach((field) => {
      const value = data[field] || '';
      let errorMessage = '';

      switch (field) {
        case 'tenantName':
          if (!(value ?? '').trim())
            errorMessage = Messages.BUSINESS_PROFILE.businessName.required;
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
          break;

        case 'contactPersonEmail':
          if (!value) {
            errorMessage = Messages.BUSINESS_PROFILE.email.required;
          } else if (!Regex.email.test(value)) {
            errorMessage = Messages.BUSINESS_PROFILE.email.invalid;
          }
          break;

        case 'contactPersonName':
          if (!(value ?? '').trim())
            errorMessage = Messages.BUSINESS_PROFILE.firstName.required;
          break;

        case 'contactPersonLastName':
          if (!(value ?? '').trim())
            errorMessage = Messages.BUSINESS_PROFILE.lastName.required;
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
          // if (!value) {
          //   errorMessage = Messages.BUSINESS_PROFILE.phone.required;
          // }
          break;

        case 'addressLine1':
          if (!(value ?? '').trim())
            errorMessage = Messages.BUSINESS_PROFILE.addressLine1.required;
          break;

        case 'state':
          if (!value) errorMessage = Messages.BUSINESS_PROFILE.state.required;
          break;

        case 'city':
          if (!(value ?? '').trim()) {
            errorMessage = Messages.BUSINESS_PROFILE.suburb.required;
          } else if (!Regex.onlyLetters.test(value)) {
            errorMessage = 'Only letters allowed!';
          }
          break;

        case 'postalCode':
          if (!value) {
            errorMessage = Messages.BUSINESS_PROFILE.postcode.required;
          } else if (!Regex.postalCode.test(value)) {
            errorMessage = Messages.BUSINESS_PROFILE.postcode.invalid;
          } else if (isNaN(Number(value))) {
            errorMessage = Messages.BUSINESS_PROFILE.postcode.invalid;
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

  function populateFields(arra: any) {
    let streetNumber = '';
    let route = '';
    let city = '';
    let state = '';
    let postalCode = '';

    arra.forEach((item: any) => {
      if (item.types.includes('street_number')) {
        streetNumber = item.long_name;
      }
      if (item.types.includes('route')) {
        route = item.long_name;
      }
      if (item.types.includes('locality')) {
        city = item.long_name;
      }
      if (item.types.includes('administrative_area_level_1')) {
        state = `${item.short_name} - ${item.long_name}`;
      }
      if (item.types.includes('postal_code')) {
        postalCode = String(item.long_name);
      }
    });

    setFormData((prevData) => ({
      ...prevData,
      addressLine1: `${streetNumber} ${route}`.trim(),
      city,
      state,
      postalCode,
      addressLine2: prevData.addressLine2, // ✅ keep whatever user typed
    }));

    const fieldErrors = validateFields({
      addressLine1: `${streetNumber} ${route}`.trim(),
      city,
      state,
      postalCode,
    });

    setErrors((prevErrors) => ({
      ...prevErrors,
      ...fieldErrors,
    }));
  }

  const handleSubmit = (e: any) => {
    e.preventDefault();
    resetLocationDetails();
    const validationErrors = validateFields(formData, true);
    const hasErrors = Object.values(validationErrors).some((val) =>
      val?.trim(),
    );

    if (hasErrors) {
      setErrors(validationErrors);
      toast.error('Please fill in all required fields.');
      return;
    }

    (async () => {
      setLoading(true);
      try {
        const formDataInput = new FormData();

        formDataInput.append('Image', formData.logo);

        const tenantId = id?.tenantId?.toString() ?? '';
        const userId = id?.id?.toString() ?? '';

        const fields: Record<string, string> = {
          TenantId: tenantId,
          TenantName: formData.tenantName.trim() ?? '',
          EmailAddress: formData.businessEmail.trim() ?? '',
          PhoneNumber: formData.phoneNumber ?? '',
          ContactPersonName: formData.contactPersonName.trim() ?? '',
          ContactPersonLastName: formData.contactPersonLastName.trim() ?? '',
          ContactPersonEmail: formData.contactPersonEmail.trim() ?? '',
          ContactPersonMobile: formData.contactPersonMobile ?? '',
          AddressLine1: formData.addressLine1.trim() ?? '',
          AddressLine2: formData.addressLine2.trim() ?? '',
          City: formData.city.trim() ?? '',
          State: formData.state ?? '',
          Country: 'Australia',
          PostalCode: formData.postalCode ?? '',
          Status: '1',
          ModifiedBy: userId,
          CreatedBy: userId,
        };

        for (const [key, value] of Object.entries(fields)) {
          formDataInput.append(key, value);
        }

        const response: any = await postDataWithFormData(
          'tenant',
          `/api/tenant`,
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
          toast.success('Business details updated successfully.');
          handleNext();
        }
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      } finally {
        setLoading(false);
      }
    })();

    // }
  };

  const handleButtonClick = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({ ...prev, imageFile: reader.result as string }));
    };
    reader.readAsDataURL(file);
    setFormData((prev) => ({ ...prev, logo: file }));
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = Math.max(0, parseInt(e.target.value))
      .toString()
      .slice(0, 4);
  };

  const handleRemoveProfilePic = async () => {
    const existingData = { ...formData };

    try {
      const response: any = await postData(
        'tenant',
        `/api/Tenant/delete-profileimage`,
        {
          blobURL: formData.imageFile,
          isDeleted: true,
          modifiedBy: id?.id,
          tenantId: id?.tenantId,
        },
      );
      console.log('delete response', response);
    } catch (error) {
      console.error('Error deleting profile image:', error);
    }
    setFormData({ ...existingData, logo: '', imageFile: null });
  };

  const allStateOptions = states.map((s: any) => ({
    label: s.name,
    value: s.name,
  }));

  return (
    <div className="inner-form">
      <div className="form-container has-sticky-btn">
        <div className="inner-form-section">
          <h5 className="inner-form-title">Business Information</h5>
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <InformationTooltipIcon
                  title="Enter Business Name"
                  labelName="Business Name"
                />
                <TextField
                  placeholder="Enter business name"
                  type="text"
                  color="info"
                  size="small"
                  name="tenantName"
                  value={formData.tenantName}
                  onChange={handleChange}
                  disabled={loading}
                  error={!!errors.tenantName}
                  helperText={errors.tenantName}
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
                <InformationTooltipIcon
                  title="Enter Business Email Address"
                  labelName="Business Email Address"
                />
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
                <InformationTooltipIcon
                  title="Enter Business Phone Number"
                  labelName="Business Phone Number"
                />
                <PhoneInputField
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={({ target }) =>
                    handleChange({
                      target,
                    } as React.ChangeEvent<HTMLInputElement>)
                  }
                  placeholder="(0X) XXXX XXXX"
                  error={errors.phoneNumber}
                  icon={contactPersonPhoneIcon}
                  disabled={loading}
                />
              </div>
            </Grid>
          </Grid>
        </div>
        <div className="inner-form-section">
          <h5 className="inner-form-title">Contact Person Details</h5>
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <InformationTooltipIcon
                  title="Enter First Name"
                  labelName="First Name"
                />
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
                <InformationTooltipIcon
                  title="Enter Last Name"
                  labelName="Last Name"
                />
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
                <InformationTooltipIcon
                  title="Enter Email Address"
                  labelName="Email Address"
                />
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
                <InformationTooltipIcon
                  title="Enter Mobile Number"
                  labelName="Mobile Number"
                />
                <PhoneInputField
                  name="contactPersonMobile"
                  value={formData.contactPersonMobile}
                  onChange={({ target }) =>
                    handleChange({
                      target,
                    } as React.ChangeEvent<HTMLInputElement>)
                  }
                  placeholder="04XX XXX XXX"
                  error={errors.contactPersonMobile}
                  icon={contactPersonPhoneIcon}
                  disabled={loading}
                />
              </div>
            </Grid>
          </Grid>
        </div>
        <LogoUploader
          // logoUrl={imgUrl ? imgUrl : formData.logo}
          logoUrl={formData.imageFile}
          onUpload={handleButtonClick}
          onRemove={handleRemoveProfilePic}
        />
        <div className="inner-form-section">
          <h5 className="inner-form-title">Business Address</h5>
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
                  disabled={loading}
                  error={!!errors.addressLine1}
                  helperText={errors.addressLine1}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={LocationNameIcon} />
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
                <InformationTooltipWithoutAsterisk
                  title="Enter Address Line 2"
                  labelName="Address Line 2"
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
                  error={!!errors.addressLine2}
                  helperText={errors.addressLine2}
                  disabled={loading}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={LocationNameIcon} />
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
                <InformationTooltipIcon
                  title="Select State"
                  labelName="State"
                />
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
                <InformationTooltipIcon
                  title="Enter postcode"
                  labelName="Postcode"
                />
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
                  // onClick={handleBack}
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
                    'Save & Next'
                  )}
                </Button>
              </div>
            </Grid>
          </Grid>
        </div>
      </div>
    </div>
  );
};
