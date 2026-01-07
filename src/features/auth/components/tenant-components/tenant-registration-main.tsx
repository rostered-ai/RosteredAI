import {
  Box,
  Button,
  Grid,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { API_BASE_URL, postDataWithFormData } from '@/services/apiservices';

import 'react-toastify/dist/ReactToastify.css';
import contactphoneIcon from '../../../../assets/contactphoneIcon.svg';
import IconEmail from '../../../../assets/IconEmail.svg';
import userLogo from '../../../../assets/userLogo.svg';

import { RegistrationSuccess } from './regitrationsuccesssection';
import classes from './TenantRegistrationMain.module.css';

interface FormFields {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
}

export const TenantRegistrationMain = () => {
  const [userSuccess, setUserSuccess] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigator = useNavigate();
  const [formData, setFormData] = useState<FormFields>({
    businessName: '',
    businessEmail: '',
    businessPhone: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
  });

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

  const validateField = (name: keyof FormFields, value: string) => {
    let errorMessage = '';

    switch (name) {
      case 'businessName':
        if (!value) {
          errorMessage = 'Business Name is required';
        }
        break;
      case 'businessEmail':
        if (!value) {
          errorMessage = 'Business Email is required';
        } else if (!/\S+@\S+\.\S+/.test(value)) {
          errorMessage = 'Please enter a valid email address';
        }
        break;
      case 'businessPhone':
        if (!value) {
          errorMessage = 'Business Phone Number is required';
        } else if (!/^\+\d{12}$/.test(value)) {
          errorMessage = 'Please enter a valid phone number (10-15 digits)';
        }
        break;
      case 'contactName':
        if (!value) {
          errorMessage = 'Contact Person Name is required';
        }
        break;
      case 'contactEmail':
        if (!value) {
          errorMessage = 'Contact Email is required';
        } else if (!/\S+@\S+\.\S+/.test(value)) {
          errorMessage = 'Please enter a valid email address';
        }
        break;
      case 'contactPhone':
        if (!value) {
          errorMessage = 'Contact Phone Number is required';
        } else if (!/^\+\d{12}$/.test(value)) {
          errorMessage = 'Please enter a valid phone number (10-15 digits)';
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = Object.keys(formData).every((key) => {
      const fieldName = key as keyof FormFields;
      validateField(fieldName, formData[fieldName]);
      return !errors[fieldName];
    });

    if (isValid) {
      if (image) {
        (async () => {
          try {
            const formDataInput = new FormData();
            formDataInput.append('FormFile', image);
            for (const [, value] of formDataInput.entries()) {
              if (value instanceof File) {
                console.log('File name:', value.name);
                console.log('File size:', value.size);
              }
            }
            const response: any = await postDataWithFormData(
              'tenant',
              `/api/Tenant/tenant-register?TenantName=${formData.businessName}&EmailAddress=${formData.businessEmail}&Phone=${formData.businessPhone}&ContactPersonName=${formData.contactName}&ContactPersonEmail=${formData.contactEmail}&ContactPersonPhone=${formData.contactPhone}&Status=1&CreatedBy=1`,
              formDataInput,
              { 'Content-Type': 'multipart/formdata' },
            );
            console.log(response);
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
          } catch (err) {
            console.log(err);
          }
        })();
      }
    }
  };

  const handleFileChange = (event: any) => {
    const file = event.target.files[0];
    console.log(file.name);
    setImage(file);
  };

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return userSuccess ? (
    <RegistrationSuccess businessEmail={''} />
  ) : (
    <Box
      sx={{
        bgcolor: 'white',
        p: 4,
        zIndex: 5,
        borderRadius: 7,
        boxShadow: 3,
      }}
    >
      <Typography className={classes.font} variant="h5" gutterBottom>
        Create Business Account
      </Typography>
      <Typography
        className={classes.fontSubheaderorbutton}
        variant="body2"
        gutterBottom
      >
        Welcome! Let’s get started by entering your business’s essential
        details. This information will help us personalise your account and
        provide you with the best experience possible. Just a few quick fields,
        and you’ll be on your way!
      </Typography>
      <div
        style={{
          margin: '20px -32px 20px',
          border: 0,
          opacity: 0.1,
          borderTop: '1px solid #222',
        }}
      ></div>
      <span className={classes.businessDetailsTitle}>Business Details</span>
      <Box sx={{ width: '100%', margin: '1rem 0rem' }}>
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid item xs={6}>
            <div>
              <label
                htmlFor="business-name"
                className={classes.fontSubheaderorbutton}
              >
                Business Name<span style={{ color: 'red' }}>*</span>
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
                size="small"
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                error={!!errors.businessName}
                helperText={errors.businessName}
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
          <Grid item xs={6}>
            <div>
              <label
                htmlFor="business-name"
                className={classes.fontSubheaderorbutton}
              >
                Business Email Address<span style={{ color: 'red' }}>*</span>
              </label>
              <TextField
                margin="dense"
                fullWidth
                type="email"
                color="info"
                autoComplete="false"
                placeholder="Enter your Email Address"
                size="small"
                name="businessEmail"
                sx={{
                  borderRadius: 2,
                  marginBottom: 3,
                  '& .MuiInputBase-root': {
                    borderRadius: '10px',
                    height: '50px',
                  },
                }}
                value={formData.businessEmail}
                onChange={handleChange}
                error={!!errors.businessEmail}
                helperText={errors.businessEmail}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <img alt="micro" src={IconEmail} />
                    </InputAdornment>
                  ),
                  autoComplete: 'new-password',
                }}
              />
            </div>
          </Grid>
          <Grid item xs={6}>
            <div>
              <label
                htmlFor="business-name"
                className={classes.fontSubheaderorbutton}
              >
                Business Phone Number<span style={{ color: 'red' }}>*</span>
              </label>
              <TextField
                margin="dense"
                fullWidth
                type="text"
                color="info"
                autoComplete="false"
                placeholder="Enter your Contact Number"
                size="small"
                name="businessPhone"
                value={formData.businessPhone}
                onChange={handleChange}
                sx={{
                  borderRadius: 2,
                  marginBottom: 3,
                  '& .MuiInputBase-root': {
                    borderRadius: '10px',
                    height: '50px',
                  },
                }}
                error={!!errors.businessPhone}
                helperText={errors.businessPhone}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <img alt="micro" src={contactphoneIcon} />
                    </InputAdornment>
                  ),
                  autoComplete: 'new-password',
                }}
              />
            </div>
          </Grid>
        </Grid>
      </Box>
      <span className={classes.businessDetailsTitle}>Contact Details</span>
      <Box sx={{ width: '100%', margin: '1rem 0rem' }}>
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid item xs={6}>
            <div>
              <label
                htmlFor="business-name"
                className={classes.fontSubheaderorbutton}
              >
                Contact Person Name<span style={{ color: 'red' }}>*</span>
              </label>
              <TextField
                margin="dense"
                fullWidth
                placeholder="Enter your Name"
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
                name="contactName"
                value={formData.contactName}
                onChange={handleChange}
                error={!!errors.contactName}
                helperText={errors.contactName}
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
          <Grid item xs={6}>
            <div>
              <label
                htmlFor="business-name"
                className={classes.fontSubheaderorbutton}
              >
                Contact Person Email Address
                <span style={{ color: 'red' }}>*</span>
              </label>
              <TextField
                margin="dense"
                fullWidth
                type="email"
                color="info"
                autoComplete="false"
                placeholder="Enter your Email Address"
                size="small"
                name="contactEmail"
                sx={{
                  borderRadius: 2,
                  marginBottom: 3,
                  '& .MuiInputBase-root': {
                    borderRadius: '10px',
                    height: '50px',
                  },
                }}
                value={formData.contactEmail}
                onChange={handleChange}
                error={!!errors.contactEmail}
                helperText={errors.contactEmail}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <img alt="micro" src={IconEmail} />
                    </InputAdornment>
                  ),
                  autoComplete: 'new-password',
                }}
              />
            </div>
          </Grid>
          <Grid item xs={6}>
            <div>
              <label
                htmlFor="business-name"
                className={classes.fontSubheaderorbutton}
              >
                Contact Person Phone Number
                <span style={{ color: 'red' }}>*</span>
              </label>
              <TextField
                margin="dense"
                fullWidth
                type="text"
                color="info"
                autoComplete="false"
                placeholder="Enter your Contact Number"
                size="small"
                name="contactPhone"
                sx={{
                  borderRadius: 2,
                  marginBottom: 3,
                  '& .MuiInputBase-root': {
                    borderRadius: '10px',
                    height: '50px',
                  },
                }}
                value={formData.contactPhone}
                onChange={handleChange}
                error={!!errors.contactPhone}
                helperText={errors.contactPhone}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <img alt="micro" src={contactphoneIcon} />
                    </InputAdornment>
                  ),
                  autoComplete: 'new-password',
                }}
              />
            </div>
          </Grid>
        </Grid>
      </Box>
      <span className={classes.businessDetailsTitle}>Upload Logo</span>
      <Box sx={{ width: '100%', margin: '1rem 0rem' }}>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: 'none' }} // Hide the input element
        />
        <div>
          <label htmlFor="business-name">
            Upload your business logo (SVG, PNG, JPG, or GIF format)
          </label>
          <div className={classes.uploadSection}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                height: '100%',
                margin: '0rem 1rem',
              }}
            >
              <Button
                sx={{
                  mt: 2,
                  mb: 2,
                  mr: 2,
                  fontFamily: 'DM Sans, sans-serif',
                  background: 'lightgrey',
                  color: '#222',
                  height: '80px',
                  fontWeight: 600,
                }}
                onClick={handleButtonClick}
              >
                Business Logo
              </Button>
              {!image ? (
                <span style={{ color: '#222' }}>
                  SVG, PNG, JPG or GIF (Max 800x400px)
                </span>
              ) : (
                <span style={{ color: 'black' }}>{image?.name}</span>
              )}
            </div>
          </div>
        </div>
      </Box>
      <div
        style={{
          margin: '20px -32px 20px',
          border: 0,
          opacity: 0.1,
          borderTop: '1px solid #222',
        }}
      ></div>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Button
          size="large"
          variant="text"
          onClick={() => navigator('/')}
          sx={{
            mt: 2,
            mb: 2,
            fontFamily: 'DM Sans, sans-serif',
            background: 'transparent',
            color: 'deepskyblue',
            fontWeight: 600,
          }}
        >
          Back to Login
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

            color: '#ffff',
            boxShadow: '0px 24px 40px -8px rgba(1, 173, 239, 0.2)',
          }}
        >
          Create Account
        </Button>
      </div>
    </Box>
  );
};
