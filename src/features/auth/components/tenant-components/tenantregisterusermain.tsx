/* eslint-disable */
import {
  CircularProgress,
  Grid,
  InputAdornment,
  TextField,
  Tooltip,
} from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { postDataWithFormData } from '@/services/apiservices';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import 'react-toastify/dist/ReactToastify.css';
import contactphoneIcon from '../../../../assets/contactphoneIcon.svg';
import IconTooltip from '../../../../assets/IconTooltip.svg';
import IconEmail from '../../../../assets/IconEmail.svg';
import userLogo from '../../../../assets/userLogo.svg';

import { RegistrationSuccess } from './regitrationsuccesssection';

import classes from './TenantRegistrationMain.module.css';
import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';
import Messages from '@/constants/messages';
import Regex from '@/utils/regex';
import { FieldLimits } from '@/constants/fieldLimits';
import { validateAustralianMobile } from '@/utils/utility';
import { FieldValidators } from '@/utils/fieldPatterns';

// Define the validation schema using Zod
const formSchema = z.object({
  businessName: z
    .string()
    .min(1, { message: Messages.BUSINESS_ACCOUNT.businessName.required })

    .refine(
      (val: any) => !!val.trim() && FieldValidators.name.pattern.test(val),
      {
        message: FieldValidators.name.message,
      },
    ),

  businessEmail: z
    .string()
    .min(1, { message: Messages.BUSINESS_ACCOUNT.businessEmail.required })

    .regex(Regex.email, {
      message: Messages.BUSINESS_ACCOUNT.businessEmail.invalid,
    }),
  businessPhone: z
    .string()
    .min(1, Messages.BUSINESS_ACCOUNT.businessPhone.required) // First check if field is empty
    // .min(10, 'Mobile number must be at least 10 digits')
    .superRefine((value, ctx) => {
      const error = validateAustralianMobile(
        value,
        Messages.BUSINESS_ACCOUNT.businessPhone.required,
        Messages.BUSINESS_ACCOUNT.businessPhone.invalid,
        true,
      );
      if (error) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: error,
        });
      }
    }),

  // .refine((value) => {
  //   if (!value) return false;

  //   const formattedNumber = value.replace(/\D/g, ''); // Remove non-numeric characters

  //   if (formattedNumber.startsWith('6104') && formattedNumber.length !== 12) {
  //     return false;
  //   }
  //   if (
  //     formattedNumber.startsWith('614') &&
  //     !formattedNumber.startsWith('6104') &&
  //     formattedNumber.length !== 11
  //   ) {
  //     return false;
  //   }

  //   return true;
  // }, 'Invalid Australian Mobile Number Format'),

  FirstName: z
    .string()
    .min(1, { message: Messages.BUSINESS_ACCOUNT.firstName.required })

    .refine(
      (val: any) => !!val.trim() && FieldValidators.name.pattern.test(val),
      {
        message: FieldValidators.name.message,
      },
    ),

  contactEmail: z
    .string()
    .min(1, { message: Messages.BUSINESS_ACCOUNT.contactEmail.required })

    .regex(Regex.email, {
      message: Messages.BUSINESS_ACCOUNT.contactEmail.invalid,
    }),
  contactPhone: z
    .string()
    .min(1, Messages.BUSINESS_ACCOUNT.contactMobile.required) // First check if field is empty
    .superRefine((value, ctx) => {
      const error = validateAustralianMobile(
        value,
        Messages.BUSINESS_ACCOUNT.contactMobile.required,
        Messages.BUSINESS_ACCOUNT.contactMobile.invalid,
      );
      if (error) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: error,
        });
      }
    }),

  // .refine((value) => {
  //   if (!value) return false;

  //   const formattedNumber = value.replace(/\D/g, ''); // Remove non-numeric characters

  //   if (formattedNumber.startsWith('6104') && formattedNumber.length !== 12) {
  //     return false;
  //   }
  //   if (
  //     formattedNumber.startsWith('614') &&
  //     !formattedNumber.startsWith('6104') &&
  //     formattedNumber.length !== 11
  //   ) {
  //     return false;
  //   }
  //   return true;
  // }, 'Invalid Australian Mobile Number Format'),
  contactPersonLastName: z
    .string()
    .min(1, { message: Messages.BUSINESS_ACCOUNT.lastName.required })

    .refine(
      (val: any) => !!val.trim() && FieldValidators.name.pattern.test(val),
      {
        message: FieldValidators.name.message,
      },
    ),
});

// Define the form data type from the Zod schema
type FormData = z.infer<typeof formSchema>;

export const TenantRegistrationMain = () => {
  const [userSuccess, setUserSuccess] = useState(false);
  const [image] = useState<File | null>(null);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Initialize react-hook-form with Zod schema
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    getValues,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      businessName: '',
      businessEmail: '',
      businessPhone: '',
      FirstName: '',
      contactEmail: '',
      contactPhone: '',
      contactPersonLastName: '',
    },
  });

  // Get current values for display purposes
  const formValues = watch();

  const onSubmit = async (data: FormData) => {
    setLoading(true);

    try {
      const formDataInput = new FormData();
      if (image !== null) {
        formDataInput.append('FormFile', image);
      } else {
        formDataInput.append('FormFile', 'null');
      }

      const response: any = await postDataWithFormData(
        'tenant',
        `/api/Tenant/tenant-register?TenantName=${data.businessName.trim()}&EmailAddress=${data.businessEmail.trim()}&PhoneNumber=${data.businessPhone}&ContactPersonName=${data.FirstName.trim()}&ContactPersonLastName=${data.contactPersonLastName.trim()}&ContactPersonEmail=${data.contactEmail.trim()}&ContactPersonMobile=${data.contactPhone}&Status=1&CreatedBy=00000000-0000-0000-0000-000000000000`,
        formDataInput,
        { 'Content-Type': 'multipart/formdata' },
      );

      if (response === -1) {
        toast.error('Tenant Email Address Exists.');
      } else if (response === -2) {
        toast.error('User Email Address Exists.');
      } else if (response === -3) {
        toast.error(
          'This phone number is already registered with another tenant. Please choose a different phone number.',
        );
      } else if (response === -4) {
        toast.error(
          'This mobile number is already registered with another tenant. Please choose a different mobile number.',
        );
      } else {
        toast.success('Business Successfully Created!');
        localStorage.setItem('tenant_id', response);
        setUserSuccess(true);
      }
    } catch (err: any) {
      if (err?.response?.data?.message) {
        toast.error(err?.response?.data?.message);
      } else {
        toast.error('Something went wrong!');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle phone input changes
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormData;
    setValue(fieldName, value, { shouldValidate: true });
  };

  return userSuccess ? (
    <RegistrationSuccess businessEmail={formValues.contactEmail} />
  ) : (
    <div>
      <div className="group-space">
        <h3>Create Your Business Account</h3>
        <p>
          Let’s get started by setting up your business profile. Provide a few
          key details so we can tailor your experience and get you up and
          running quickly.
        </p>
      </div>
      <hr />
      <div className="group-space">
        <div className="form-container">
          <h5>Business Details</h5>
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
              <div className="form-group">
                <label className="form-label">
                  Business Name
                  <span style={{ color: 'red', marginLeft: '2px' }}>
                    *
                  </span>{' '}
                  <Tooltip title="Enter Business Name" arrow>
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
                  disabled={loading}
                  placeholder="Enter business name"
                  type="text"
                  size="small"
                  {...register('businessName')}
                  error={!!errors.businessName}
                  helperText={errors.businessName?.message}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <img alt="micro" src={userLogo} />
                      </InputAdornment>
                    ),
                    inputProps: {
                      maxLength: FieldLimits.tenantName,
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
              <div className="form-group">
                <label className="form-label">
                  Business Email Address
                  <span style={{ color: 'red', marginLeft: '2px' }}>
                    *
                  </span>{' '}
                  <Tooltip title="Enter Business Email Address" arrow>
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
                  disabled={loading}
                  type="email"
                  autoComplete="false"
                  placeholder="info@businessname.com"
                  size="small"
                  {...register('businessEmail')}
                  error={!!errors.businessEmail}
                  helperText={errors.businessEmail?.message}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <img alt="micro" src={IconEmail} />
                      </InputAdornment>
                    ),
                    autoComplete: 'new-password',
                    inputProps: {
                      maxLength: FieldLimits.email,
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
              <div className="form-group">
                <label className="form-label">
                  Business Phone Number
                  <span style={{ color: 'red', marginLeft: '2px' }}>
                    *
                  </span>{' '}
                  <Tooltip title="Enter Business Phone Number" arrow>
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

                <PhoneInputField
                  name="businessPhone"
                  value={formValues.businessPhone}
                  onChange={({ target }) =>
                    handlePhoneChange({
                      target,
                    } as React.ChangeEvent<HTMLInputElement>)
                  }
                  placeholder="(0X) XXXX XXXX"
                  error={errors.businessPhone?.message}
                  icon={contactphoneIcon}
                  disabled={loading}
                />
              </div>
            </Grid>
          </Grid>
          <h5 className={`${errors.businessPhone?.message && 'mt-3'}`}>
            Contact Person Details
          </h5>
          <p>
            Enter the full detail of the main contact person for your business.
            This person will act as the primary administrator of the account.
          </p>
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
              <div className="form-group">
                <label className="form-label">
                  First Name
                  <span style={{ color: 'red', marginLeft: '2px' }}>
                    *
                  </span>{' '}
                  <Tooltip title="Enter First Name" arrow>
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
                  disabled={loading}
                  placeholder="Enter your first name"
                  type="text"
                  size="small"
                  {...register('FirstName')}
                  error={!!errors.FirstName}
                  helperText={errors.FirstName?.message}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <img alt="micro" src={userLogo} />
                      </InputAdornment>
                    ),
                    inputProps: {
                      maxLength: FieldLimits.firstName,
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
              <div className="form-group">
                <label className="form-label">
                  Last Name
                  <span style={{ color: 'red', marginLeft: '2px' }}>
                    *
                  </span>{' '}
                  <Tooltip title="Enter Last Name" arrow>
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
                  disabled={loading}
                  type="text"
                  color="info"
                  autoComplete="false"
                  placeholder="Enter your last name"
                  size="small"
                  {...register('contactPersonLastName')}
                  error={!!errors.contactPersonLastName}
                  helperText={errors.contactPersonLastName?.message}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <img alt="micro" src={userLogo} />
                      </InputAdornment>
                    ),
                    autoComplete: 'new-password',
                    inputProps: {
                      maxLength: FieldLimits.lastName,
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
              <div className="form-group">
                <label className="form-label">
                  Email Address
                  <span style={{ color: 'red', marginLeft: '2px' }}>
                    *
                  </span>{' '}
                  <Tooltip title="Enter Email Address" arrow>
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
                  disabled={loading}
                  type="email"
                  autoComplete="false"
                  placeholder="Enter email address"
                  size="small"
                  {...register('contactEmail')}
                  error={!!errors.contactEmail}
                  helperText={errors.contactEmail?.message}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <img alt="micro" src={IconEmail} />
                      </InputAdornment>
                    ),
                    autoComplete: 'new-password',
                    inputProps: {
                      maxLength: FieldLimits.email,
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
              <div className="form-group">
                <label className="form-label">
                  Mobile Number
                  <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
                  <Tooltip title="Enter Mobile Number" arrow>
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
                <PhoneInputField
                  name="contactPhone"
                  value={formValues.contactPhone}
                  onChange={({ target }) =>
                    handlePhoneChange({
                      target,
                    } as React.ChangeEvent<HTMLInputElement>)
                  }
                  placeholder="04XX XXX XXX"
                  error={errors.contactPhone?.message}
                  icon={contactphoneIcon}
                  disabled={loading}
                />
              </div>
            </Grid>
          </Grid>
        </div>
      </div>
      <hr />
      <div className="group-space">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid item xs={12} sm={12} md={6} lg={12} xl={6}>
            <div className="btn-container btn-gap flex flex-row-reverse">
              <Button
                className="btn btn-primary"
                disabled={loading}
                onClick={handleSubmit(onSubmit)}
                variant="default"
              >
                {loading && (
                  <CircularProgress
                    style={{
                      position: 'absolute',
                    }}
                    className={classes.circularProgress}
                  />
                )}
                <span className="self-center flex">
                  Create My Business Account
                </span>
              </Button>
              <Button
                disabled={loading}
                variant="ghost"
                onClick={() => navigate('/')}
                className="btn btn-outline-dark btn-none"
              >
                Back to Login
              </Button>
            </div>
          </Grid>
        </Grid>
      </div>
    </div>
  );
};
