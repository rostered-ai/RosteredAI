/* eslint-disable check-file/filename-naming-convention */
import {
  Grid,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  InputAdornment,
  TextField,
  Typography,
  TypographyProps,
  FormControlLabelProps,
  FormLabelProps,
  FormHelperTextProps,
} from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { usePlacesWidget } from 'react-google-autocomplete';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';

import { Spinner } from '@/components/ui/spinner';
import InfoTooltip from '@/components/ui/tooltip/tooltip';
import { getData, postDataWithFormDataStaff } from '@/services/apiservices';
import { DesktopDatePicker, LocalizationProvider } from '@mui/x-date-pickers';
// eslint-disable-next-line import/order
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import 'react-toastify/dist/ReactToastify.css';
import { newEmployeeSchema } from '@/utils/common-validation';

import addressMarker from '../../../../../assets/addressMarker.svg';
import CheckboxChecked from '../../../../../assets/CheckboxChecked.svg';
import CheckboxUnchecked from '../../../../../assets/CheckboxUnchecked.svg';
import contactphoneIcon from '../../../../../assets/contactphoneIcon.svg';

import GoogleMapsIcon from '../../../../../assets/GoogleMapsIcon.svg';
import IconEmail from '../../../../../assets/IconEmail.svg';
import postCodeIcon from '../../../../../assets/postCodeIcon.svg';
import suburbIcon from '../../../../../assets/suburbIcon.svg';
import UploadProfilePic from '../../../../../assets/UploadProfilePic.svg';
import userLogo from '../../../../../assets/userLogo.svg';
import {
  useManualEmployee,
  useManualStaff,
  useSwitchTabs,
} from '../reuseablestores';

import { zodResolver } from '@hookform/resolvers/zod';
import { styled } from '@mui/material/styles';
import { fetchPlaceDetails } from '@/utils/utility';
import ControlledSearchableSelect from '@/components/ui/StateSelectWithSearch/ControlledSearchableSelect';
import { getUserAI } from '@/lib/auth';
import { CalendarIcon } from 'lucide-react';
import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';

interface FormFields {
  TblStaffId: any;
  TblUserId: any;
  TblTenantId: any;
  TblStaffCategoryId: any;
  HiredOn: string;
  TerminatedOn: string;
  AddressLine1: string;
  AddressLine2: string;
  City: string;
  State: string;
  Country: string;
  PostCode: string;
  Status: any;
  CreatedBy: any;
  CreatedDate: string;
  ModifiedBy: any;
  ModifiedDate: string;
  FirstName: string;
  MiddleName: string;
  LastName: string;
  PrefferedName: string;
  EmailAddress: string;
  MobileNumber: string;
  PhoneNumber: string;
  DateOfBirth: string;
  EmployeeStartDate: string;
  Gender: string;
  PayrollCesDt: string;
  ProfilePic: string;
  TimeClockPasscode: string;
  PayrollId: string;
  RegType: string;
  IsDesktopLoginEnable: boolean;
  PermissionLevel: string;
}
interface StyledFormControlLabelProps
  extends Omit<FormControlLabelProps, 'control' | 'label'> {
  label: React.ReactNode;
  control: React.ReactElement;
}

interface StyledLabelProps extends TypographyProps {
  children: React.ReactNode;
}

interface StyledFormHelperTextProps extends FormHelperTextProps {
  children: React.ReactNode;
}

interface CustomFormLabelProps extends FormLabelProps {
  children: React.ReactNode;
}
const StyledFormControlLabel = styled(
  FormControlLabel,
)<StyledFormControlLabelProps>(({ theme }) => ({
  '& .MuiFormControlLabel-label': {
    fontFamily: 'DM Sans, sans-serif',
  },
}));

const StyledLabel = styled(Typography)<StyledLabelProps>(({ theme }) => ({
  display: 'block',
}));

const StyledFormHelperText = styled(FormHelperText)<StyledFormHelperTextProps>(
  ({ theme }) => ({
    fontFamily: 'DM Sans, sans-serif',
  }),
);

export const ManualStaffEmployeeDetails = ({
  handleBack,
  handleNext,
}: {
  handleBack: any;
  handleNext: any;
}) => {
  const [country] = useState('au');
  const [doc, setDoc] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { staffTabId } = useSwitchTabs();
  const { StaffManualId } = useManualStaff();
  const user = getUserAI();
  const [states, setStates] = useState([]);
  const [errorMessage, setErrorMessage] = useState<string | null>('');
  const [permissionLevel, setPermissionLevel] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const { ManualStaffEmployee, changeValue } = useManualEmployee();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    control,
    watch,
  } = useForm<FormFields>({
    resolver: zodResolver(newEmployeeSchema),
    defaultValues: ManualStaffEmployee,
    mode: 'onChange',
  });
  const emaploystart = watch('EmployeeStartDate');
  console.log(emaploystart, 'employe start');
  const { ref: materialRef } = usePlacesWidget({
    apiKey: 'AIzaSyA9xsJVd6WMfGAGFbH4byE_drHFAU-upTg',
    onPlaceSelected: async (place: any) => {
      const businessName = await fetchPlaceDetails(place.place_id);

      populateFields(
        place.address_components,
        place.formatted_address,
        businessName,
      );
      console.log(place, 'ADER');
    },
    options: {
      types: ['geocode', 'establishment'],
      componentRestrictions: { country },
    },
  });

  const handleButtonClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.svg, .png, .jpg, .gif';

    input.onchange = (e: any) => {
      const file = e.target.files[0];

      if (file) {
        const validFileTypes = [
          'image/svg+xml',
          'image/png',
          'image/jpeg',
          'image/gif',
        ];
        if (!validFileTypes.includes(file.type)) {
          setErrorMessage(
            'Invalid file type. Please upload SVG, PNG, JPG, or GIF.',
          );
          return;
        }

        const img = new Image();
        const reader = new FileReader();

        reader.onload = () => {
          img.src = reader.result as string;

          img.onload = () => {
            const { width, height } = img;
            if (width > 800 || height > 400) {
              setErrorMessage('Image dimensions should not exceed 800x400px.');
              return;
            }
            setDoc(file);
            setImageUrl(reader.result as string);
            setErrorMessage(null);
          };
        };

        reader.readAsDataURL(file);
      }
    };

    input.click();
  };
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      console.log(file.name);
      setDoc(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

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
  // const [errors] = useState<Partial<FormFields>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    changeValue((prevData: any) => ({
      ...prevData,
      [fieldName]: value,
    }));
  };

  const handleChangeCheckbocx = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;

    const fieldName = name as keyof FormFields;

    changeValue((prevData: any) => ({
      ...prevData,
      [fieldName]: checked,
    }));
  };

  function populateFields(
    components: any[],
    formatted_address: string,
    businessName: any,
  ) {
    type AddressData = {
      AddressLine1: string;
      AddressLine2: string;
      City: string;
      State: string;
      PostCode: string;
    };

    // Temporarily store individual address parts
    let streetNumber = '';
    let route = '';
    const updatedFormData: Partial<AddressData> = {};

    const fieldMap: { [key: string]: keyof AddressData } = {
      sublocality_level_1: 'AddressLine2',
      locality: 'City',
      administrative_area_level_1: 'State',
      postal_code: 'PostCode',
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
            fieldKey === 'PostCode'
              ? String(item.long_name)
              : fieldKey === 'State'
                ? `${item.short_name} - ${item.long_name}`
                : item.long_name;
        }
      }
    });

    if (businessName) {
      updatedFormData.AddressLine1 = `${businessName}`.trim();
    } else if (streetNumber || route) {
      updatedFormData.AddressLine1 = `${streetNumber} ${route}`.trim();
    } else if (formatted_address) {
      updatedFormData.AddressLine1 = formatted_address.split(',')[0].trim();
    }
    console.log(updatedFormData, 'updatedFormData');
    setValue('AddressLine1', updatedFormData.AddressLine1 || '', {
      shouldValidate: true,
    });
    setValue('AddressLine2', updatedFormData.AddressLine2 || '', {
      shouldValidate: true,
    });
    setValue('City', updatedFormData.City || '', {
      shouldValidate: true,
    });
    setValue('State', updatedFormData.State || '', {
      shouldValidate: true,
    });
    setValue('PostCode', updatedFormData.PostCode || '', {
      shouldValidate: true,
    });
    // changeValue({ ...ManualStaffEmployee, ...updatedFormData });
  }

  // const handleFileChange = (event: any) => {
  //   const file = event.target.files[0];
  //   console.log(file.name);
  //   setDoc(file);
  // };

  const handleRemoveProfilePic = () => {
    const existingData = { ...ManualStaffEmployee };
    changeValue({ ...existingData, ProfilePic: '' });
    setDoc(null);
    setImageUrl(null);
  };
  const handlePermissionLevelChange = (value: string) => {
    setPermissionLevel((prev) => {
      if (prev.includes(value)) {
        return prev.filter((item) => item !== value);
      } else {
        return [...prev, value];
      }
    });
  };
  const postDataWithFormDataAndParams = async (
    url: string,
    formData: FormData,
    params: Record<string, any>,
    headers: Record<string, string>,
  ) => {
    // Build URL with query parameters, filtering out undefined values
    const queryParams = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        queryParams.append(key, value.toString());
      }
    }

    const fullUrl = `${url}?${queryParams.toString()}`;

    // Make the API call with the form data
    return await postDataWithFormDataStaff('staff', fullUrl, formData, headers);
  };

  const [loading, setLoading] = useState(false);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = Math.max(0, parseInt(e.target.value))
      .toString()
      .slice(0, 4);
  };
  const formatDate = (date: string) => {
    if (!date) return '';

    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const year = d.getFullYear();

    return `${day}/${month}/${year}`;
  };
  const onSubmit = async (data: FormFields) => {
    setLoading(true); // Show spinner
    console.log(data, 'datta');
    try {
      const formDataInput = new FormData();
      if (doc) {
        formDataInput.append('ProfilePicFile', doc);
      }

      for (const [, value] of formDataInput.entries()) {
        if (value instanceof File) {
          console.log('File name:', value.name);
          console.log('File size:', value.size);
        }
      }

      const response: any = await postDataWithFormDataAndParams(
        `/staff-manual-registration`,
        formDataInput,
        {
          TblStaffId: data.TblStaffId ?? '00000000-0000-0000-0000-000000000000',
          TblUserId: data.TblUserId ?? '00000000-0000-0000-0000-000000000000',
          TblTenantId: user?.tenantId,
          TblStaffCategoryId:
            data.TblStaffCategoryId ?? '00000000-0000-0000-0000-000000000000',
          HiredOn: data.HiredOn ?? '',
          TerminatedOn: data.TerminatedOn ?? '',
          AddressLine1: data.AddressLine1.trim() ?? '',
          AddressLine2: data.AddressLine2.trim() ?? '',
          City: data.City.trim() ?? '',
          State: data.State ?? '',
          Country: data.Country ?? 'Australia',
          PostCode: data.PostCode ?? '',
          Status: 1,
          CreatedBy: user?.id ?? '',
          // ModifiedBy: data.ModifiedBy ?? '',
          // ModifiedDate: data.ModifiedDate ?? '',
          FirstName: data.FirstName.trim() ?? '',
          MiddleName: data.MiddleName.trim() ?? '',
          LastName: data.LastName.trim() ?? '',
          PrefferedName: data.PrefferedName.trim() ?? '',
          EmailAddress: data.EmailAddress.trim() ?? '',
          MobileNumber: data.MobileNumber ?? '',
          PhoneNumber: data.PhoneNumber ?? '',
          DateOfBirth: formatDate(data.DateOfBirth) ?? '',
          Gender: data.Gender ?? '',
          PayrollCesDt: data.PayrollCesDt ?? '',
          EmployeeStartDate: data.EmployeeStartDate ?? '',
          ProfilePic: data.ProfilePic ?? '',
          TimeClockPasscode: data.TimeClockPasscode ?? '',
          PayrollId: data.PayrollId ?? '',
          PermissionLevel: permissionLevel.toString() ?? '',
          RegType: 'Manual',
          IsDesktopLoginEnable: data.IsDesktopLoginEnable,
        },
        { 'Content-Type': 'multipart/formdata' },
      );
      if (response == 'ffffffff-ffff-ffff-ffff-ffffffffffff') {
        toast.error('Staff already exists with this email address .');
        return;
      } else if (response == 'ffffffff-ffff-ffff-ffff-fffffffeffff') {
        toast.error('Staff already exists with this mobile number.');
        return;
      }

      toast.success('Employee added successfully');
      navigate('/app/staff-registration');
      // handleNext();
    } catch (err) {
      toast.error('Something went wrong. Please try again.');
      console.error(err);
    } finally {
      setLoading(false); // Hide spinner
    }
  };

  const allStateOptions = states.map((s: any) => ({
    label: s.name,
    value: s.name,
  }));

  return (
    <div className="inner-page-container flex">
      <div className="content-area">
        <div className="form-container has-sticky-btn">
          <div className="inner-form-section">
            <h5 className="inner-form-title">Personal Details</h5>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                <div className="form-group">
                  <label htmlFor="text-first-name" className="form-label">
                    First Name <span style={{ color: 'red' }}>*</span>
                  </label>
                  <TextField
                    fullWidth
                    id="text-first-name"
                    placeholder="Enter your first name"
                    type="text"
                    color="info"
                    size="small"
                    {...register('FirstName')}
                    error={!!errors.FirstName}
                    // helperText={errors.FirstName?.message}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={userLogo} />
                        </InputAdornment>
                      ),
                    }}
                  />
                  {errors.FirstName && (
                    <FormHelperText error>
                      {errors.FirstName?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                <div className="form-group">
                  <label htmlFor="middle-name" className="form-label">
                    Middle Name/s
                  </label>
                  <TextField
                    fullWidth
                    id="middle-name"
                    placeholder="Enter your middle name"
                    type="text"
                    color="info"
                    size="small"
                    {...register('MiddleName')}
                    error={!!errors.MiddleName}
                    helperText={errors.MiddleName?.message}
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
              <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                <div className="form-group">
                  <label htmlFor="last-name" className="form-label">
                    Last Name <span style={{ color: 'red' }}>*</span>
                  </label>

                  <TextField
                    fullWidth
                    id="last-name"
                    placeholder="Enter your Last Name"
                    type="text"
                    color="info"
                    size="small"
                    {...register('LastName')}
                    error={!!errors.LastName}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={userLogo} />
                        </InputAdornment>
                      ),
                    }}
                  />
                  {errors.LastName && (
                    <FormHelperText error>
                      {errors.LastName?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="preferred-name" className="form-label">
                    Preferred Name
                  </label>
                  <TextField
                    fullWidth
                    id="preferred-name"
                    placeholder="Enter your preferred name"
                    type="text"
                    color="info"
                    size="small"
                    {...register('PrefferedName')}
                    error={!!errors.PrefferedName}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={userLogo} />
                        </InputAdornment>
                      ),
                    }}
                  />
                  {errors.PrefferedName && (
                    <FormHelperText error>
                      {errors.PrefferedName?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="email" className="form-label">
                    Email Address <span style={{ color: 'red' }}>*</span>
                    <InfoTooltip title="Enter your email" />
                  </label>
                  <TextField
                    fullWidth
                    id="email"
                    placeholder="Enter your email"
                    type="email"
                    color="info"
                    size="small"
                    {...register('EmailAddress')}
                    error={!!errors.EmailAddress}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={IconEmail} />
                        </InputAdornment>
                      ),
                    }}
                  />
                  {errors.EmailAddress && (
                    <FormHelperText error>
                      {errors.EmailAddress?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="phone-number" className="form-label">
                    Mobile Number <span style={{ color: 'red' }}>*</span>
                    <InfoTooltip title="Enter mobile number" />
                  </label>
                  <div
                    className={`flex flex-wrap tel-input-container ${errors.MobileNumber ? 'has-error' : ''}`}
                  >
                    <Controller
                      name="MobileNumber"
                      control={control}
                      render={({ field }) => (
                        <PhoneInputField
                          {...field}
                          name="MobileNumber"
                          placeholder="Enter your phone number"
                          country="au"
                        />
                      )}
                    />
                    <div className="MuiInputAdornment-root">
                      <img alt="phone icon" src={contactphoneIcon} />
                    </div>
                  </div>
                  {errors.MobileNumber && (
                    <FormHelperText error>
                      {errors.MobileNumber?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="phone-number" className="form-label">
                    Work Number
                    <InfoTooltip title="Enter work number" />
                  </label>
                  <div
                    className={`flex flex-wrap tel-input-container ${errors.PhoneNumber ? 'has-error' : ''}`}
                  >
                    <Controller
                      name="PhoneNumber"
                      control={control}
                      render={({ field }) => (
                        <PhoneInputField
                          {...field}
                          name="PhoneNumber"
                          placeholder="Enter your work number"
                          country="au"
                        />
                      )}
                    />
                    <div className="MuiInputAdornment-root">
                      <img alt="phone icon" src={contactphoneIcon} />
                    </div>
                  </div>
                  {errors.PhoneNumber && (
                    <FormHelperText error>
                      {errors.PhoneNumber?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="dob" className="form-label">
                    Date of Birth
                    <InfoTooltip title="Enter date of birth" />{' '}
                  </label>
                  <div className="input-date">
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <Controller
                        name="DateOfBirth"
                        control={control}
                        render={({
                          field: { onChange, value, ...restField },
                        }) => (
                          <DesktopDatePicker
                            format="DD/MM/YYYY"
                            disableFuture
                            value={value ? dayjs(value) : null}
                            onChange={(date) => {
                              if (date && date.isValid()) {
                                onChange(date.toISOString());
                              } else {
                                onChange(null);
                              }
                            }}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                size: 'small',
                                error: !!errors.DateOfBirth,
                                placeholder: 'Select date of birth',
                              },
                            }}
                            reduceAnimations
                            closeOnSelect={false}
                            slots={{ openPickerIcon: CalendarIcon }}
                          />
                        )}
                      />
                    </LocalizationProvider>
                  </div>
                  {errors.DateOfBirth && (
                    <FormHelperText error>
                      {errors.DateOfBirth?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="contact-number" className="form-label">
                    Employment start date
                    <InfoTooltip title="Enter employment start date" />{' '}
                  </label>

                  <div className="input-date">
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <Controller
                        name="EmployeeStartDate"
                        control={control}
                        render={({
                          field: { onChange, value, ...restField },
                        }) => (
                          <DesktopDatePicker
                            {...restField}
                            format="DD/MM/YYYY"
                            disableFuture
                            closeOnSelect={false}
                            value={value ? dayjs(value) : null}
                            reduceAnimations
                            onChange={(date) => {
                              if (date && date.isValid()) {
                                onChange(date.toISOString());
                              } else {
                                onChange(null);
                              }
                            }}
                            slots={{ openPickerIcon: CalendarIcon }}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                size: 'small',
                                placeholder: 'Employment start date',
                              },
                            }}
                          />
                        )}
                      />
                    </LocalizationProvider>
                  </div>
                </div>
              </Grid>
            </Grid>
          </div>
          <div className="inner-form-section">
            <h5 className="inner-form-title">Address</h5>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <div className="form-group">
                  <label htmlFor="abc" className="form-label">
                    Search your Business Address
                  </label>
                  <TextField
                    id="abc"
                    fullWidth
                    placeholder="Enter your Business Name"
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
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="address-1" className="form-label">
                    Address Line 1 <span style={{ color: 'red' }}>*</span>
                  </label>

                  <TextField
                    fullWidth
                    placeholder="Enter building, street name etc..."
                    type="text"
                    color="info"
                    size="small"
                    {...register('AddressLine1')}
                    error={!!errors.AddressLine1}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={addressMarker} />
                        </InputAdornment>
                      ),
                    }}
                  />
                  {errors.AddressLine1 && (
                    <FormHelperText error>
                      {errors.AddressLine1?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="address-2" className="form-label">
                    Address Line 2
                    {/* <span style={{ color: 'red' }}>*</span> */}
                  </label>

                  <TextField
                    fullWidth
                    type="text"
                    color="info"
                    autoComplete="false"
                    placeholder="Enter landmark, nearby location etc..."
                    size="small"
                    {...register('AddressLine2')}
                    // error={!!errors.AddressLine2}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={addressMarker} />
                        </InputAdornment>
                      ),
                    }}
                  />
                  {/* {errors.AddressLine2 && (
                    <FormHelperText error>
                      {errors.AddressLine2?.message}
                    </FormHelperText>
                  )} */}
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="suburb" className="form-label">
                    Suburb <span style={{ color: 'red' }}>*</span>
                  </label>
                  <TextField
                    fullWidth
                    type="text"
                    color="info"
                    autoComplete="false"
                    placeholder="Enter suburb"
                    size="small"
                    {...register('City')}
                    error={!!errors.City}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={suburbIcon} />
                        </InputAdornment>
                      ),
                    }}
                  />
                  {errors.City && (
                    <FormHelperText error>
                      {errors.City?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="state" className="form-label">
                    State <span style={{ color: 'red' }}>*</span>
                  </label>

                  <ControlledSearchableSelect
                    name="State"
                    control={control}
                    options={allStateOptions}
                    placeholder="Select State"
                    error={!!errors.State}
                    helperText={errors.State?.message}
                  />
                  {errors.State && (
                    <FormHelperText error>
                      {errors.State?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="postcode" className="form-label">
                    Postcode <span style={{ color: 'red' }}>*</span>
                  </label>
                  <TextField
                    fullWidth
                    type="number"
                    color="info"
                    autoComplete="false"
                    placeholder="Enter postcode"
                    size="small"
                    {...register('PostCode')}
                    error={!!errors.PostCode}
                    onInput={handleInput}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={postCodeIcon} />
                        </InputAdornment>
                      ),
                    }}
                  />
                  {errors.PostCode && (
                    <FormHelperText error>
                      {errors.PostCode?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
            </Grid>
          </div>
          <div className="inner-form-section">
            <h5 className="inner-form-title">Upload Profile Picture</h5>
            <div className="form-group">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: 'none' }} // Hide the input element
              />
              <label className="form-label">Add Profile Pic</label>
              <div className="file-drag-drop">
                {imageUrl ? (
                  <div className="file-drag-drop-img">
                    <img src={imageUrl} alt="uploaded profile" />
                  </div>
                ) : ManualStaffEmployee.ProfilePic?.length === 0 ? (
                  <div
                    className="file-drag-drop-img"
                    onClick={handleButtonClick}
                  >
                    {' '}
                    <img src={UploadProfilePic} alt="uploaded profile" />
                  </div>
                ) : (
                  <div className="file-drag-drop-img">
                    <img
                      src={ManualStaffEmployee.ProfilePic}
                      alt="uploaded profile"
                    />
                  </div>
                )}
                <div className="file-drag-drop-title">
                  {!doc ? (
                    ManualStaffEmployee.ProfilePic?.length === 0 ? (
                      <span
                        onClick={handleButtonClick}
                        onKeyDown={handleButtonClick}
                        role="button"
                        tabIndex={0}
                      >
                        <span>5mb max</span> |{' '}
                        <span style={{ color: '#01ADEF' }}>Choose photo</span>
                      </span>
                    ) : (
                      <span>
                        <span>5mb max</span> |{' '}
                        <span
                          tabIndex={0}
                          onClick={handleButtonClick}
                          onKeyDown={handleButtonClick}
                          role="button"
                          style={{ color: '#01ADEF' }}
                        >
                          Reupload Photo
                        </span>{' '}
                        {imageUrl && (
                          <span
                            tabIndex={0}
                            onClick={handleRemoveProfilePic}
                            onKeyDown={handleRemoveProfilePic}
                            role="button"
                            style={{ color: 'red' }}
                          >
                            Remove Photo
                          </span>
                        )}
                        |{' '}
                        <span
                          tabIndex={0}
                          onClick={handleRemoveProfilePic}
                          onKeyDown={handleRemoveProfilePic}
                          role="button"
                          style={{ color: 'red' }}
                        >
                          Remove Photo
                        </span>
                      </span>
                    )
                  ) : (
                    <span>
                      <span style={{ color: 'var(--dark)' }}>{doc?.name}</span>{' '}
                      |{' '}
                      <span
                        tabIndex={0}
                        onClick={handleButtonClick}
                        onKeyDown={handleButtonClick}
                        role="button"
                        style={{ color: '#01ADEF' }}
                      >
                        Reupload Photo
                      </span>{' '}
                      |{' '}
                      {imageUrl && (
                        <span
                          tabIndex={0}
                          onClick={handleRemoveProfilePic}
                          onKeyDown={handleRemoveProfilePic}
                          role="button"
                          style={{ color: 'red' }}
                        >
                          Remove Photo
                        </span>
                      )}
                    </span>
                  )}
                </div>
                <div
                  className="file-drag-drop-icon"
                  onClick={handleButtonClick}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12.8333 9.33333V12.25C12.8333 12.4047 12.7719 12.5531 12.6625 12.6625C12.5531 12.7719 12.4047 12.8333 12.25 12.8333H1.75C1.59529 12.8333 1.44692 12.7719 1.33752 12.6625C1.22812 12.5531 1.16667 12.4047 1.16667 12.25V9.33333H0V12.25C0 12.7141 0.184374 13.1592 0.512563 13.4874C0.840752 13.8156 1.28587 14 1.75 14H12.25C12.7141 14 13.1592 13.8156 13.4874 13.4874C13.8156 13.1592 14 12.7141 14 12.25V9.33333H12.8333Z"
                      fill="#01ADEF"
                    ></path>
                    <path
                      d="M6.98062 6.63436e-06C6.7509 -0.000626634 6.52331 0.0440815 6.3109 0.131569C6.09849 0.219056 5.90543 0.347602 5.74279 0.50984L3.45671 2.79592L4.28154 3.62076L6.40137 1.50151L6.41654 11.0833H7.58321L7.56804 1.50967L9.67912 3.62076L10.504 2.79592L8.21787 0.50984C8.05534 0.34762 7.86238 0.21908 7.65007 0.131591C7.43775 0.0441028 7.21026 -0.000613577 6.98062 6.63436e-06Z"
                      fill="#01ADEF"
                    ></path>
                  </svg>
                </div>
              </div>
              {errorMessage && (
                <FormHelperText error={errorMessage.length !== 0}>
                  {errorMessage}
                </FormHelperText>
              )}
            </div>
          </div>
          <div className="inner-form-section">
            <h5 className="inner-form-title">Other Details</h5>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="time-clock" className="form-label">
                    Time clock passcode
                  </label>
                  <TextField
                    fullWidth
                    placeholder="Enter Time Clock passcode"
                    type="number"
                    color="info"
                    size="small"
                    {...register('TimeClockPasscode')}
                    error={!!errors.TimeClockPasscode}
                  />
                  {errors.TimeClockPasscode && (
                    <FormHelperText error>
                      {errors.TimeClockPasscode?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="payroll-id" className="form-label">
                    Payroll ID
                  </label>
                  <TextField
                    fullWidth
                    type="number"
                    color="info"
                    autoComplete="false"
                    placeholder="Enter your Payroll Id"
                    size="small"
                    {...register('PayrollId')}
                    error={!!errors.PayrollId}
                  />
                  {errors.PayrollId && (
                    <FormHelperText error>
                      {errors.PayrollId?.message}
                    </FormHelperText>
                  )}
                </div>
              </Grid>
            </Grid>
          </div>
          <div className="inner-form-section">
            <h5 className="inner-form-title">Asign Permission levels</h5>
            <p className="inner-form-subtitle">You can select more than one</p>
            <div className="form-group">
              <FormControl variant="standard">
                <FormGroup>
                  <div className="form-check">
                    <StyledFormControlLabel
                      control={
                        <Checkbox
                          icon={
                            <img src={CheckboxUnchecked} alt="checkbox-1" />
                          }
                          checkedIcon={
                            <img src={CheckboxChecked} alt="checkbox-2" />
                          }
                          onChange={() => handlePermissionLevelChange('admin')}
                          checked={permissionLevel.includes('admin')}
                        />
                      }
                      label="Admin"
                    />
                    <FormHelperText>
                      Access to all functions in Workforce
                    </FormHelperText>
                  </div>
                  <div className="form-check">
                    <StyledFormControlLabel
                      control={
                        <Checkbox
                          icon={
                            <img src={CheckboxUnchecked} alt="checkbox-1" />
                          }
                          checkedIcon={
                            <img src={CheckboxChecked} alt="checkbox-2" />
                          }
                          onChange={() =>
                            handlePermissionLevelChange('manager')
                          }
                          checked={permissionLevel.includes('manager')}
                        />
                      }
                      label="Manager"
                    />
                    <FormHelperText>
                      Manage rosters and timesheets for staff in selected
                      location and can also be rostered for timesheet purposes.
                    </FormHelperText>
                  </div>
                  <div className="form-check">
                    <StyledFormControlLabel
                      control={
                        <Checkbox
                          icon={
                            <img src={CheckboxUnchecked} alt="checkbox-3" />
                          }
                          checkedIcon={
                            <img src={CheckboxChecked} alt="checkbox-4" />
                          }
                          onChange={() =>
                            handlePermissionLevelChange('employee')
                          }
                          checked={permissionLevel.includes('employee')}
                        />
                      }
                      label="Employee"
                    />
                    <FormHelperText>
                      Active employee who can be rostered and use the time clock
                      for timesheets
                    </FormHelperText>
                  </div>
                  <div className="form-check">
                    <label
                      htmlFor="custompermission"
                      className="form-check-sublabel"
                    >
                      Customisable permissions
                    </label>

                    <StyledFormControlLabel
                      control={
                        <Checkbox
                          icon={
                            <img src={CheckboxUnchecked} alt="checkbox-7" />
                          }
                          checkedIcon={
                            <img src={CheckboxChecked} alt="checkbox-8" />
                          }
                          {...register('IsDesktopLoginEnable')}
                          inputProps={{ 'aria-label': 'Enable Desktop Login' }}
                        />
                      }
                      label="Employee - Enable Rostered desktop login"
                    />
                  </div>
                </FormGroup>
              </FormControl>
            </div>
          </div>
          <div className="btn-column device-sticky-btn">
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="btn-container btn-gap flex">
                  <button className="btn btn-dark " onClick={handleBack}>
                    {' '}
                    Back
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={handleSubmit(onSubmit)}
                    disabled={loading}
                  >
                    {loading ? <Spinner /> : 'Create Employee'}
                  </button>
                </div>
              </Grid>
            </Grid>
          </div>
        </div>
      </div>
      <div className="side-advertise"></div>
    </div>
  );
};
