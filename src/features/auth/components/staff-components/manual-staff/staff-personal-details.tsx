/* eslint-disable check-file/filename-naming-convention */
import {
  Checkbox,
  FormHelperText,
  Grid,
  InputAdornment,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import React, { useRef, useState, useEffect } from 'react';
import { usePlacesWidget } from 'react-google-autocomplete';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import FilterCaret from '@/assets/FilterCaret.svg';
import InfoTooltip from '@/components/ui/tooltip/tooltip';
import { getUserAI } from '@/lib/auth';
import { getData, postDataWithFormData } from '@/services/apiservices';
import { staffPersonalDetailsSchema } from '@/utils/common-validation';

import addressMarker from '../../../../../assets/addressMarker.svg';
import contactphoneIcon from '../../../../../assets/contactphoneIcon.svg';

import 'react-toastify/dist/ReactToastify.css';
import IconEmail from '../../../../../assets/IconEmail.svg';
import postCodeIcon from '../../../../../assets/postCodeIcon.svg';
import suburbIcon from '../../../../../assets/suburbIcon.svg';
import UploadProfilePic from '../../../../../assets/UploadProfilePic.svg';
import userLogo from '../../../../../assets/userLogo.svg';
import { useManualEmployee, useStaff } from '../reuseablestores';

import 'react-phone-input-2/lib/style.css';
import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';

import { fetchPlaceDetails } from '@/utils/utility';
import GoogleAddressAutocomplete, {
  parseGoogleAddress,
} from '@/components/ui/GoogleAddressAutocomplete';
import useAustralianStates from '@/hooks/useAustralianStates';

import { DesktopDatePicker, LocalizationProvider } from '@mui/x-date-pickers';
// eslint-disable-next-line import/order
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import CalendarIcon from '@/components/ui/Icon/CalendarIcon';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { usePermissionContext } from '@/context/permission-context';
import { handlePostalCodeInput } from '@/utils/common-functions';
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
  Payroll: string;
  TimeClockPasscode: string;
  PayrollId: string;
  RegType: string;
  IsDesktopLoginEnable: boolean;
}

interface StaffProps {
  handleBack?: () => void;
  handleNext?: () => void;
}
export const StaffPersonalDetails: React.FC<StaffProps> = ({
  handleBack,
  handleNext,
}: StaffProps) => {
  const id = getUserAI();
  const { hasPermission } = usePermissionContext();
  const staffPermission = {
    isView: hasPermission('StaffManagement.StaffManagement', 'view'),
    isManage: hasPermission('StaffManagement.StaffManagement', 'manage'),
    isDelete: hasPermission('StaffManagement.StaffManagement', 'delete'),
  };
  const [country] = useState('au');
  const [doc, setDoc] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { states: stateOptions } = useAustralianStates();

  const { ManualStaffEmployee, changeValue } = useManualEmployee();
  const { changeValueStaff, staffDetails } = useStaff();
  const [states, setStates] = useState([]);
  const [errorMessage, setErrorMessage] = useState<string | null>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    control,
  } = useForm<FormFields>({
    resolver: zodResolver(staffPersonalDetailsSchema),
    defaultValues: {
      TblStaffId: staffDetails?.tblStaffId,
      TblUserId: staffDetails?.tblUserId,
      TblTenantId: id?.tenantId,
      TblStaffCategoryId: 0,
      HiredOn: staffDetails?.hiredOn || '',
      TerminatedOn: staffDetails?.terminatedOn || '',
      AddressLine1: staffDetails?.addressLine1 || '',
      AddressLine2: staffDetails?.addressLine2 || '',
      City: staffDetails?.city || '',
      State: staffDetails?.state || '',
      Country: staffDetails?.country || 'Australia',
      PostCode: staffDetails?.postCode || '',
      Status: staffDetails?.status || '',
      CreatedBy: staffDetails?.createdBy || '',
      CreatedDate: staffDetails?.createdDate || '',
      ModifiedBy: id?.id || '',
      ModifiedDate: '',
      EmployeeStartDate: staffDetails?.employeeStartDate || '',
      FirstName: staffDetails?.firstName || '',
      MiddleName: staffDetails?.middleName || '',
      LastName: staffDetails?.lastName || '',
      PrefferedName: staffDetails?.prefferedName || '',
      EmailAddress: staffDetails?.emailAddress || '',
      MobileNumber: staffDetails?.mobileNumber || '',
      PhoneNumber: staffDetails?.phoneNumber || '',
      DateOfBirth: staffDetails?.dateOfBirth || '',
      Gender: staffDetails?.gender || '',
      PayrollCesDt: staffDetails?.payrollCesDt || '',
      ProfilePic: staffDetails?.profilePic || '',
      TimeClockPasscode: staffDetails?.timeClockPasscode || '',
      PayrollId: staffDetails?.payrollId || '',
      RegType: staffDetails?.regType || 'Manual',
      Payroll: '',
      IsDesktopLoginEnable: staffDetails?.isDesktopLoginEnable || false,
    },
  });

  useEffect(() => {
    if (staffDetails) {
      reset({
        TblStaffId: staffDetails?.tblStaffId,
        TblUserId: staffDetails?.tblUserId,
        TblTenantId: id?.tenantId,
        TblStaffCategoryId: 0,
        HiredOn: staffDetails?.hiredOn || '',
        TerminatedOn: staffDetails?.terminatedOn || '',
        AddressLine1: staffDetails?.addressLine1 || '',
        AddressLine2: staffDetails?.addressLine2 || '',
        City: staffDetails?.city || '',
        State: staffDetails?.state || '',
        Country: staffDetails?.country || 'Australia',
        PostCode: staffDetails?.postCode || '',
        Status: staffDetails?.status || '',
        CreatedBy: staffDetails?.createdBy || '',
        CreatedDate: staffDetails?.createdDate || '',
        ModifiedBy: id?.id || '',
        ModifiedDate: '',
        FirstName: staffDetails?.firstName || '',
        MiddleName: staffDetails?.middleName || '',
        LastName: staffDetails?.lastName || '',
        PrefferedName: staffDetails?.prefferedName || '',
        EmailAddress: staffDetails?.emailAddress || '',
        MobileNumber: staffDetails?.mobileNumber || '',
        PhoneNumber: staffDetails?.phoneNumber || '',
        DateOfBirth: staffDetails?.dateOfBirth || '',
        EmployeeStartDate: staffDetails?.employeeStartDate || '',
        Gender: staffDetails?.gender || '',
        PayrollCesDt: staffDetails?.payrollCesDt || '',
        ProfilePic: staffDetails?.profilePic || '',
        TimeClockPasscode: staffDetails?.timeClockPasscode || '',
        PayrollId: staffDetails?.payrollId || '',
        RegType: staffDetails?.regType || 'Manual',
        Payroll: '',
        IsDesktopLoginEnable: staffDetails?.isDesktopLoginEnable || false,
      });
    }
  }, [staffDetails, reset]);
  const { ref: materialRef } = usePlacesWidget({
    apiKey: 'AIzaSyA9xsJVd6WMfGAGFbH4byE_drHFAU-upTg',
    onPlaceSelected: async (place: any) => {
      const businessName = await fetchPlaceDetails(place.place_id);

      populateFields(
        place.address_components,
        place.formatted_address,
        businessName,
      );
    },
    options: {
      types: ['geocode', 'establishment'],
      componentRestrictions: { country },
    },
  });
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

    setValue('AddressLine1', updatedFormData.AddressLine1 || '', {
      shouldValidate: true,
    });
    setValue('AddressLine2', updatedFormData.AddressLine2 || '', {
      shouldValidate: true,
    });
    setValue('City', updatedFormData.City || '', { shouldValidate: true });
    setValue('State', updatedFormData.State || '', { shouldValidate: true });
    setValue('PostCode', updatedFormData.PostCode || '', {
      shouldValidate: true,
    });
    // changeValue({ ...ManualStaffEmployee, ...updatedFormData });
  }
  const handleButtonClick = (e: React.MouseEvent | React.KeyboardEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.svg, .png, .jpg, .gif';

    input.onchange = (e: any) => {
      e.preventDefault();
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
    event.preventDefault(); // P
    const file = event.target.files?.[0];
    if (file) {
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
        console.error(err);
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

  const handleChangeCheckbox = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setValue(name as keyof FormFields, checked);
    changeValue((prevData: any) => ({
      ...prevData,
      [name]: checked,
    }));
  };

  const staffId = localStorage.getItem('selectedStaff');
  const getDataByStaffId = async () => {
    try {
      const response: any = await getData(
        'staff',
        `/api/Staff/get-staff?ID=${staffId?.toString()}`,
      );
      if (response) {
        changeValueStaff(response);
      }
    } catch (error) {
      console.error('Error fetching staff details:', error);
    }
  };

  useEffect(() => {
    if (staffId && !staffDetails?.tblStaffId) {
      getDataByStaffId();
    }
  }, [staffId, staffDetails?.tblStaffId]);

  const handleRemoveProfilePic = () => {
    const existingData = { ...ManualStaffEmployee };
    changeValue({ ...existingData, ProfilePic: '' });
    setDoc(null);
    setImageUrl(null);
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
    return await postDataWithFormData('staff', fullUrl, formData, headers);
  };
  const onSubmit = async (data: FormFields) => {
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
      setLoading(true);
      console.log(staffDetails.createdBy, 'createdBy');
      // Usage:
      const response = await postDataWithFormDataAndParams(
        `/staff-manual-registration`,
        formDataInput,
        {
          TblStaffId: staffDetails.tblStaffId,
          TblUserId: staffDetails?.tblUserId,
          TblTenantId: data?.TblTenantId,
          TblStaffCategoryId: data?.TblStaffCategoryId,
          HiredOn: data.HiredOn ?? '',
          TerminatedOn: data.TerminatedOn ?? '',
          AddressLine1: data.AddressLine1 ?? '',
          AddressLine2: data.AddressLine2 ?? '',
          City: data.City ?? '',
          State: data.State ?? '',
          Country: data.Country ?? 'Australia',
          PostCode: data.PostCode ?? '',
          Status: data.Status ?? '',
          CreatedBy: staffDetails?.createdBy ?? '',
          CreatedDate: staffDetails?.createdDate ?? '',
          ModifiedBy: id?.id ?? '',
          ModifiedDate: new Date().toISOString() ?? '',
          FirstName: data.FirstName ?? '',
          MiddleName: data.MiddleName ?? '',
          LastName: data.LastName ?? '',
          PrefferedName: data.PrefferedName ?? '',
          EmailAddress: data.EmailAddress ?? '',
          MobileNumber: data.PhoneNumber ?? '',
          PhoneNumber: data.PhoneNumber ?? '',
          DateOfBirth: data.DateOfBirth ?? '',
          Gender: data.Gender ?? '',
          EmployeeStartDate: data.EmployeeStartDate ?? '',
          PayrollCesDt: data.PayrollCesDt ?? '',
          ProfilePic: data.ProfilePic ?? '',
          TimeClockPasscode: data.TimeClockPasscode ?? '',
          PayrollId: data.PayrollId ?? '',
          RegType: 'Manual',
          IsDesktopLoginEnable: data.IsDesktopLoginEnable,
        },
        { 'Content-Type': 'multipart/formdata' },
      );
      changeValueStaff({
        ...staffDetails,

        hiredOn: data.HiredOn || '',
        terminatedOn: data.TerminatedOn || '',
        addressLine1: data.AddressLine1 || '',
        addressLine2: data.AddressLine2 || '',
        city: data.City || '',
        state: data.State || '',
        country: data.Country || 'Australia',
        postCode: data.PostCode || '',
        status: data.Status || '',

        firstName: data.FirstName || '',
        middleName: data.MiddleName || '',
        lastName: data.LastName || '',
        prefferedName: data.PrefferedName || '',
        emailAddress: data.EmailAddress || '',
        mobileNumber: data.MobileNumber || '',
        phoneNumber: data.PhoneNumber || '',
        dateOfBirth: data.DateOfBirth || '',
        employeeStartDate: data.EmployeeStartDate || '',
        payrollCesDt: data.PayrollCesDt || '',
        gender: data.Gender || '',
        profilePic: imageUrl || data.ProfilePic || '',
        timeClockPasscode: data.TimeClockPasscode || '',
        payrollId: data.PayrollId || '',
      });

      toast.success('Staff personal details updated successfully.');
      if (handleNext) {
        handleNext();
      }
    } catch (err) {
      toast.error('Something went wrong Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAddress = async (
    parsed: ReturnType<typeof parseGoogleAddress>,
    lat: string,
    lng: string,
    place: any,
  ) => {
    const waitForStates = async () => {
      let tries = 0;
      while (
        (!Array.isArray(stateOptions) || stateOptions.length === 0) &&
        tries < 10
      ) {
        await new Promise((res) => setTimeout(res, 100));
        tries++;
      }
    };
    await waitForStates();
    populateFields(
      place.address_components,
      place.formatted_address,
      place.name,
    );
    // setValue('lattitude', lat);
    // setValue('longitude', lng);
  };
  const genderOptions = [
    { label: 'Male', value: 'Male' },
    { label: 'Female', value: 'Female' },
    { label: 'Other', value: 'Other' },
  ];

  return (
    <>
      <div className="form-container">
        {/*for status display don't remove below code */}
        {/* <div className="mt-1 rounded-lg border-2 border-[#01ADEF] bg-[#E6F7FD] p-3.5">
          <div className="flex items-start space-x-3">
            <AlertCircle className="mt-1 size-5 text-[#01ADEF]" />

            <div className="flex-1">
              <h3 className="mb-1 text-[14px] font-semibold">
                Mark John doesn't have access to Roastred.ai yet
              </h3>
              <p className="mb-2 text-sm">
                Click the button to send Mark John an email inviting them to set
                up an account with Roastred.ai
              </p>
              <p className="text-sm">
                <p className="text-sm font-medium text-[#01ADEF] underline">
                  Send Invite
                </p>
              </p>
            </div>
          </div>
        </div>
        <div className="mt-4 rounded-lg border-2 border-[#FF9800] bg-[#FFF3E0] p-3.5">
          <div className="flex items-start space-x-3">
            <AlertCircle className="mt-1 size-5 text-[#FF9800]" />

            <div className="flex-1">
              <h3 className="mb-1 text-[14px] font-semibold">
                Awaiting acceptance
              </h3>
              <p className="mb-2 text-sm">
                Mark John has been invited to use Roastred.ai, but hasn't
                accepted.
              </p>
              <p className="text-sm">
                <p className="text-sm font-medium text-[#FF9800] underline">
                  Send Another Invitation
                </p>
              </p>
            </div>
          </div>
        </div> */}
        <form
          className="mt-3"
          onSubmit={handleSubmit(onSubmit)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
            }
          }}
        >
          <div className="inner-form-section">
            <h5 className="inner-form-title">Personal Details</h5>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid item xs={12} sm={6} md={6} lg={6} xl={4}>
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
              <Grid item xs={12} sm={6} md={6} lg={6} xl={4}>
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
              <Grid item xs={12} sm={6} md={6} lg={6} xl={4}>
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
                    Email Address <span style={{ color: 'red' }}>*</span>{' '}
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
                </div>
                {errors.EmailAddress && (
                  <FormHelperText error>
                    {errors.EmailAddress?.message}
                  </FormHelperText>
                )}
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="phone-number" className="form-label">
                    Mobile Number <span style={{ color: 'red' }}>*</span>{' '}
                    <InfoTooltip title="Enter phone number" />
                  </label>
                  <div className={`${errors.MobileNumber ? 'has-error' : ''}`}>
                    <Controller
                      name="MobileNumber"
                      control={control}
                      render={({ field }) => (
                        <PhoneInputField
                          {...field}
                          name="MobileNumber"
                          placeholder="Enter your phone number"
                        />
                      )}
                    />
                    <img
                      alt="phone icon"
                      src={contactphoneIcon}
                      style={{
                        position: 'absolute',
                        right: '15px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        zIndex: 1,
                        pointerEvents: 'none',
                      }}
                    />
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
                  <div className={` ${errors.PhoneNumber ? 'has-error' : ''}`}>
                    <Controller
                      name="PhoneNumber"
                      control={control}
                      render={({ field }) => (
                        <PhoneInputField
                          {...field}
                          name="PhoneNumber"
                          placeholder="Enter your phone number"
                        />
                      )}
                    />
                    <img
                      alt="phone icon"
                      src={contactphoneIcon}
                      style={{
                        position: 'absolute',
                        right: '15px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        zIndex: 1,
                        pointerEvents: 'none',
                      }}
                    />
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
                    Date of Birth <InfoTooltip title="Enter date of birth" />
                  </label>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name="DateOfBirth"
                      control={control}
                      render={({
                        field: { onChange, value, ...restField },
                      }) => (
                        <DesktopDatePicker
                          {...restField}
                          format="DD/MM/YYYY"
                          disableFuture
                          closeOnSelect={false}
                          // maxDate={dayjs().subtract(18, 'year')}
                          value={value ? dayjs(value) : null}
                          onChange={(date) => {
                            onChange(date ? date.toISOString() : null);
                          }}
                          reduceAnimations
                          slots={{ openPickerIcon: CalendarIcon }}
                          slotProps={{
                            textField: {
                              fullWidth: true,
                              size: 'small',
                              error: !!errors.DateOfBirth,
                              placeholder: 'Select date of birth',
                            },
                          }}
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
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="gender-select" className="form-label">
                    Gender <InfoTooltip title="Select Gender" />{' '}
                  </label>

                  <Controller
                    name="Gender"
                    control={control}
                    render={({ field }) => (
                      <>
                        <SearchableSelect
                          name="Gender"
                          options={genderOptions}
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                          placeholder="Select Gender"
                          searchConfig={{ placeholder: 'Search gender' }}
                        />
                        {/* <Select
                          {...field}
                          fullWidth
                          displayEmpty
                          id="gender-select"
                          error={!!errors.Gender}
                          IconComponent={() => (
                            <span className="MuiSelect-icon">
                              <img src={FilterCaret} alt="industry-award" />
                            </span>
                          )}
                          renderValue={(selected) =>
                            selected ? selected : 'Select Gender'
                          }
                        >
                          <MenuItem value="Male">Male</MenuItem>
                          <MenuItem value="Female">Female</MenuItem>
                          <MenuItem value="Other">Other</MenuItem>
                        </Select> */}
                        {errors.Gender && (
                          <FormHelperText error sx={{ ml: 2 }}>
                            {errors.Gender.message}
                          </FormHelperText>
                        )}
                      </>
                    )}
                  />
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label className="form-label">
                    Employment Start Date{' '}
                    <InfoTooltip title="Enter employment start date" />
                  </label>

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
                          // maxDate={dayjs().subtract(18, 'year')}
                          value={value ? dayjs(value) : null}
                          onChange={(date) => {
                            onChange(date ? date.toISOString() : null);
                          }}
                          reduceAnimations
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
              </Grid>

              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label htmlFor="contact-number" className="form-label">
                    Employment End Date{' '}
                    <InfoTooltip title="Enter employment end date" />
                  </label>

                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name="PayrollCesDt"
                      control={control}
                      render={({
                        field: { onChange, value, ...restField },
                      }) => (
                        <DesktopDatePicker
                          {...restField}
                          format="DD/MM/YYYY"
                          value={value ? dayjs(value) : null}
                          onChange={(date) => {
                            onChange(date ? date.toISOString() : null);
                          }}
                          closeOnSelect={false}
                          slots={{ openPickerIcon: CalendarIcon }}
                          slotProps={{
                            textField: {
                              fullWidth: true,
                              size: 'small',
                              placeholder: '  Employment end date',
                            },
                          }}
                        />
                      )}
                    />
                  </LocalizationProvider>
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label className="form-label">
                    Payroll Cessation Code{' '}
                    <InfoTooltip title="Select Payroll" />{' '}
                  </label>

                  <Controller
                    name="Payroll"
                    control={control}
                    render={({ field }) => (
                      <>
                        <Select
                          {...field}
                          fullWidth
                          displayEmpty
                          id="payroll-select"
                          error={!!errors.Gender}
                          IconComponent={() => (
                            <span className="MuiSelect-icon">
                              <img src={FilterCaret} alt="industry-award" />
                            </span>
                          )}
                          renderValue={(selected) =>
                            selected ? selected : 'Voluntay Cessation'
                          }
                        >
                          {/* <MenuItem value="Male">Male</MenuItem>
                              <MenuItem value="Female">Female</MenuItem>
                              <MenuItem value="Other">Other</MenuItem> */}
                        </Select>
                        {/* {errors.Gender && (
                              <FormHelperText error sx={{ ml: 2 }}>
                                {errors.Gender.message}
                              </FormHelperText>
                            )} */}
                      </>
                    )}
                  />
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
                  <label
                    htmlFor="#business-name"
                    className="form-label"
                    style={{ color: '#222222' }}
                  >
                    Search Your Business Address
                  </label>
                  <GoogleAddressAutocomplete
                    apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
                    country={country}
                    placeholder="Search Address"
                    onAddressParsed={handleGoogleAddress || (() => {})}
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
                  <Controller
                    name="State"
                    control={control}
                    render={({ field }) => (
                      <>
                        <Select
                          {...field}
                          fullWidth
                          displayEmpty
                          id="state-select"
                          error={!!errors.State}
                          IconComponent={() => (
                            <span className="MuiSelect-icon">
                              <img src={FilterCaret} alt="industry-award" />
                            </span>
                          )}
                          renderValue={(selected) =>
                            selected ? selected : 'Select State'
                          }
                        >
                          <MenuItem value="" disabled>
                            Select State
                          </MenuItem>
                          {states.map((value: any, index: any) => {
                            return (
                              <MenuItem key={index} value={value.name}>
                                {value.name}
                              </MenuItem>
                            );
                          })}
                        </Select>

                        {errors.State && (
                          <FormHelperText error>
                            {errors.State.message}
                          </FormHelperText>
                        )}
                      </>
                    )}
                  />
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
                    onInput={handlePostalCodeInput}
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
              <label className="form-label">Add Profile Pic</label>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: 'none' }} // Hide the input element
              />

              <div className="file-drag-drop">
                {imageUrl ? (
                  <div className="file-drag-drop-img">
                    <img
                      style={{ height: '80px', width: '80px' }}
                      src={imageUrl}
                      alt="uploaded profile"
                    />
                  </div>
                ) : ManualStaffEmployee.ProfilePic?.length === 0 ? (
                  <button
                    className="file-drag-drop-img"
                    onClick={handleButtonClick}
                  >
                    {' '}
                    <img src={UploadProfilePic} alt="uploaded profile" />
                  </button>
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
                        style={{ color: '#222' }}
                      >
                        <span style={{ opacity: '0.5' }}>5mb max</span> |{' '}
                        <span style={{ color: '#01ADEF' }}>Choose photo</span>
                      </span>
                    ) : (
                      <span style={{ color: '#222', cursor: 'pointer' }}>
                        <span style={{ opacity: '0.5' }}>5mb max</span> |{' '}
                        <span
                          tabIndex={0}
                          onClick={handleButtonClick}
                          onKeyDown={handleButtonClick}
                          role="button"
                          style={{ color: '#01ADEF' }}
                        >
                          Re-Upload Photo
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
                    <span style={{ color: '#222', cursor: 'pointer' }}>
                      <span style={{ color: 'black' }}>{doc?.name}</span> |{' '}
                      <span
                        tabIndex={0}
                        onClick={handleButtonClick}
                        onKeyDown={handleButtonClick}
                        role="button"
                        style={{ color: '#01ADEF' }}
                      >
                        Re-Upload Photo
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
                <button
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
                </button>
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
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-check mb-7 -mt-2">
                  <label className="MuiFormControlLabel-root">
                    <Checkbox
                      color="primary"
                      // checked={expiry}
                      // onChange={handleExpiryChange}
                      icon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                          alt="unchecked"
                        />
                      }
                      checkedIcon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                          alt="checked"
                        />
                      }
                    />
                    <span className="text-primaryBlue">
                      Email Clock-In Details
                    </span>
                  </label>
                </div>
              </Grid>
            </Grid>
          </div>
        </form>
        <div className="btn-column">
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid
              item
              xs={staffPermission.isManage ? 12 : 6}
              sm={staffPermission.isManage ? 12 : 6}
              md={staffPermission.isManage ? 12 : 6}
              lg={staffPermission.isManage ? 12 : 6}
              xl={staffPermission.isManage ? 6 : 3}
            >
              <div className="btn-container btn-gap flex">
                <button
                  className="btn btn-dark"
                  onClick={() => navigate('/app/staff-registration')}
                >
                  Back
                </button>
                {staffPermission.isManage && (
                  <button
                    className="btn btn-primary"
                    disabled={loading}
                    onClick={handleSubmit(onSubmit)}
                  >
                    Update & Next
                  </button>
                )}
              </div>
            </Grid>
          </Grid>
        </div>
      </div>
    </>
  );
};
