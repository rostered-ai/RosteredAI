import { CircularProgress, InputAdornment, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { getData, postData } from '@/services/apiservices';
import Logo from '@/assets/logo (2).png';
import iconEye from '@/assets/iconEye.svg';
import { FieldLimits } from '@/constants/fieldLimits';
import InfoTooltip from '@/components/ui/tooltip/tooltip';
import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';
import { Spinner } from '@/components/ui/spinner';

// Zod schema for form validation
const formSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must not exceed 50 characters')
    .regex(
      /^[a-zA-Z\s'-]+$/,
      'First name can only contain letters, spaces, hyphens, and apostrophes',
    )
    .transform((val) => val.trim()),

  lastName: z
    .string()
    .min(1, 'Last name is required')
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must not exceed 50 characters')
    .regex(
      /^[a-zA-Z\s'-]+$/,
      'Last name can only contain letters, spaces, hyphens, and apostrophes',
    )
    .transform((val) => val.trim()),

  phoneNumber: z
    .string()
    .optional()
    .superRefine((value, ctx) => {
      // Skip validation if empty or undefined
      if (!value || value.trim() === '') {
        return true;
      }

      // Check minimum length
      const digitsOnly = value.replaceAll(/\D/g, '');
      if (digitsOnly.length < 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          minimum: 10,
          type: 'string',
          inclusive: true,
          message: 'Work number must be at least 10 digits',
        });
      }

      // Validate Australian mobile number format
      if (digitsOnly.startsWith('6104') && digitsOnly.length !== 12) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Invalid Australian Mobile Number Format',
        });
      }
      if (
        digitsOnly.startsWith('614') &&
        !digitsOnly.startsWith('6104') &&
        digitsOnly.length !== 11
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Invalid Australian Mobile Number Format',
        });
      }
    }),

  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(30, 'Password must not exceed 30 characters')
    .regex(/(?=.*[a-z])/, 'Password must contain at least one lowercase letter')
    .regex(/(?=.*[A-Z])/, 'Password must contain at least one uppercase letter')
    .regex(/(?=.*\d)/, 'Password must contain at least one number')
    .regex(
      /(?=.*[@$!%*?&])/,
      'Password must contain at least one special character (@$!%*?&)',
    ),
});

type FormData = z.infer<typeof formSchema>;

export const InviteLinkDetailsAdd = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [tenantData, setTenantData] = useState<any>(null);

  // Parse URL params
  const urlParams = new URLSearchParams(window.location.search);
  const tenantId = urlParams.get('tenant-id');
  const userId = urlParams.get('user-id');
  const email = urlParams.get('email');
  const verifyEmail = urlParams.get('verify-email');

  // React Hook Form setup with Zod resolver
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phoneNumber: '',
      password: '',
    },
    mode: 'onChange',
  });

  // Validate URL params on mount
  useEffect(() => {
    if (!tenantId || !userId || verifyEmail !== 'true') {
      toast.error('Invalid or incomplete verification. Please start over.');
      navigate('/');
    }
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const response: any = await getData(
          'user',
          `/get-user-by-id?Id=${userId}`,
        );
        setUserData(response || null);
        const responseTenant: any = await getData(
          'tenant',
          `/api/Tenant/get-tenant?ID=${tenantId}`,
        );
        setTenantData(responseTenant || null);
        // Pre-fill email if available
      } catch (error) {
        console.error('Error fetching user data:', error);
        toast.error('Failed to load user information.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [tenantId, userId, email, verifyEmail, navigate]);

  const handleClickShowPassword = (event: React.MouseEvent) => {
    event.preventDefault();
    setShowPassword((prev) => !prev);
  };

  const onSubmit = async (data: FormData) => {
    const payload = {
      tenantId: tenantId,
      firstName: data.firstName,
      lastName: data.lastName,
      email: email || userData?.emailAddress,
      phoneNumber: data.phoneNumber?.trim() || null,
      password: data.password,
      IsSetPassword: true,
      createdBy: userId,
    };

    try {
      const response: any = await postData(
        'user',
        `/save-staff-user-email`,
        payload,
      );

      if (response) {
        toast.success('Details added successfully!');
        // Navigate to success page or login
        navigate('/invite-link-complete');
      }
    } catch (error: any) {
      console.error('Error creating account:', error);
      const errorMessage =
        error?.response?.data?.message ||
        'Failed to create account. Please try again.';

      // Handle specific field errors from API if available
      if (error?.response?.data?.errors) {
        const apiErrors = error.response.data.errors;
        Object.keys(apiErrors).forEach((key) => {
          setError(key as keyof FormData, {
            type: 'manual',
            message: apiErrors[key],
          });
        });
      }

      toast.error(errorMessage);
    }
  };

  return (
    <div className="page-container login-page bg-primary-light">
      <div className="login-container">
        <div className="login-logo">
          <img src={Logo} alt="Logo" />
        </div>

        <div className="login-form !mt-14">
          {loading ? (
            <Spinner />
          ) : (
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="group-space">
                <h3>Join {tenantData?.tenantName} on Rostered.ai</h3>
                <p>
                  Your manager at Shop 13 has invited you to begin using
                  Rostered.ai to make scheduling easier.
                </p>
              </div>
              <hr />
              <div className="group-space">
                <div className="form-container">
                  {/* First Name and Last Name */}
                  <div className="flex gap-4">
                    <div className="form-group flex-1 !mb-2">
                      <label htmlFor="firstName" className="form-label">
                        First Name <span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Enter First Name" />{' '}
                      </label>
                      <Controller
                        name="firstName"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            id="firstName"
                            placeholder="Enter First Name"
                            type="text"
                            size="small"
                            disabled={isSubmitting}
                            helperText={errors.firstName?.message}
                            error={!!errors.firstName}
                            slotProps={{
                              input: {
                                inputProps: {
                                  maxLength: FieldLimits.firstName || 50,
                                },
                              },
                            }}
                          />
                        )}
                      />
                    </div>
                    <div className="form-group flex-1 !mb-2">
                      <label htmlFor="lastName" className="form-label">
                        Last Name <span style={{ color: 'red' }}>*</span>{' '}
                        <InfoTooltip title="Enter Last Name" />{' '}
                      </label>
                      <Controller
                        name="lastName"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            id="lastName"
                            placeholder="Enter Last Name"
                            type="text"
                            size="small"
                            disabled={isSubmitting}
                            helperText={errors.lastName?.message}
                            error={!!errors.lastName}
                            slotProps={{
                              input: {
                                inputProps: {
                                  maxLength: FieldLimits.lastName || 50,
                                },
                              },
                            }}
                          />
                        )}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-nowrap text-[#222222]">
                    To ensure timely payment, make sure your name matches the
                    details on your payroll.
                  </span>

                  {/* Mobile Number - Optional */}
                  <div className="form-group mt-6">
                    <label htmlFor="phoneNumber" className="form-label">
                      Mobile Number
                    </label>
                    <Controller
                      name="phoneNumber"
                      control={control}
                      render={({ field }) => (
                        <PhoneInputField
                          value={field.value || ''}
                          onChange={(e) => field.onChange(e.target.value)}
                          name="phoneNumber"
                          placeholder="(0X) XXXX XXXX"
                          error={errors.phoneNumber?.message}
                          disabled={isSubmitting}
                        />
                      )}
                    />
                  </div>

                  {/* Password */}
                  <div className="form-group">
                    <label htmlFor="password" className="form-label ">
                      Password <span style={{ color: 'red' }}>*</span>{' '}
                      <InfoTooltip title="Password must be at least 8 characters with uppercase, lowercase, number, and special character" />
                    </label>
                    <Controller
                      name="password"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          id="password"
                          fullWidth
                          margin="dense"
                          disabled={isSubmitting}
                          type={showPassword ? 'text' : 'password'}
                          color="info"
                          autoComplete="new-password"
                          placeholder="Enter Your Password"
                          size="small"
                          error={!!errors.password}
                          helperText={errors.password?.message}
                          sx={{
                            borderRadius: 5,
                            marginTop:'-0.5px',
                            '& .MuiInputBase-root': {
                              borderRadius: '10px',
                              height: '50px',
                            },
                          }}
                          inputProps={{
                            maxLength: 30,
                          }}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <button
                                  type="button"
                                  onClick={handleClickShowPassword}
                                  disabled={isSubmitting}
                                >
                                  <img
                                    style={{
                                      filter: !showPassword
                                        ? 'grayscale(1)'
                                        : 'none',
                                    }}
                                    alt="Eye Icon"
                                    src={iconEye}
                                  />
                                </button>
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  </div>
                </div>
              </div>
              <hr />
              <div className="group-space">
                <div className="btn-container btn-gap">
                  <Button
                    disabled={isSubmitting}
                    type="submit"
                    variant="default"
                    className="btn btn-primary"
                  >
                    {isSubmitting ? (
                      <CircularProgress size={20} />
                    ) : (
                      `Join  ${tenantData?.tenantName}`
                    )}
                  </Button>
                </div>
                <div className="text-center mt-6">
                  <p className="text-base font-normal text-[#555555]">
                    By signing up you are accepting the{' '}
                    <span className="text-primaryBlue cursor-pointer hover:underline">
                      User Terms of Service
                    </span>
                  </p>
                </div>
                <div className="text-center mt-6">
                  <p className="text-base text-[#555555] font-normal">
                    By registering, you consent to receiving notifications and
                    updates about shifts. The frequency of messages may differ.
                    Standard message and data rates could apply. Reply HELP for
                    assistance or STOP to unsubscribe.
                  </p>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
