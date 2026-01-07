import {
  Button,
  CircularProgress,
  Grid,
  InputAdornment,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import SwitchConcent from '@/components/ui/switch/switch';
import InfoTooltip from '@/components/ui/tooltip/tooltip';
import { getUserAI } from '@/lib/auth';
import { API_BASE_URL, getData, postData } from '@/services/apiservices';

import 'react-toastify/dist/ReactToastify.css';
import APIKeyIcon from '../../../../assets/APIKey.svg';
import DomainIcon from '../../../../assets/DomainNameIcon.svg';
import FilterCaret from '../../../../assets/FilterCaret.svg';
import AuthIcon from '../../../../assets/googleauthIcon.svg';

import classes from './TenantRegistrationMain.module.css';

interface FormFields {
  tenantDomainId: number;
  domainName: string;
  apikey: string;
  googleAuthKey: string;
  microsoftSecretKey: string;
  identityProvider: string;
}

// const SwitchConcent = styled(Switch)(({ theme }) => ({
//   padding: 8,

//   '& .MuiSwitch-track': {
//     borderRadius: 22 / 2,
//     backgroundColor: '#01ADEF !important',
//     opacity: '1 !important',
//     '&::before, &::after': {
//       content: '""',
//       position: 'absolute',
//       top: '50%',
//       transform: 'translateY(-50%)',
//       width: 16,
//       height: 16,
//     },
//     '&::before': {
//       backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="16" width="16" viewBox="0 0 24 24"><path fill="${encodeURIComponent(
//         theme.palette.getContrastText(theme.palette.primary.main),
//       )}" d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z"/></svg>')`,
//       left: 12,
//     },
//     '&::after': {
//       backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="16" width="16" viewBox="0 0 24 24"><path fill="${encodeURIComponent(
//         theme.palette.getContrastText(theme.palette.primary.main),
//       )}" d="M19,13H5V11H19V13Z" /></svg>')`,
//       right: 12,
//     },
//   },

//   '& .MuiSwitch-thumb': {
//     boxShadow: 'none',
//     width: 16,
//     height: 16,
//     margin: 2,
//     backgroundColor: '#ffff',
//   },
// }));

export const TenantRegistrationSSO = ({
  handleBack,
  handleNext,
}: {
  handleBack: any;
  handleNext: any;
}) => {
  const id = getUserAI();
  const [formData, setFormData] = useState<FormFields>({
    tenantDomainId: 0,
    domainName: '',
    apikey: '',
    googleAuthKey: '',
    microsoftSecretKey: '',
    identityProvider: 'g',
  });
  const [loading] = useState(false);
  const [errors, setErrors] = useState<Partial<FormFields>>({});
  const [isSSOEnabled, setIsSSOEnabled] = useState<boolean>(false);
  const [apiData, setApiData] = useState<any>({});

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleToggleChange = (event: any) => {
    setIsSSOEnabled(event.target.checked);
  };

  useEffect(() => {
    (async () => {
      try {
        const resposne: any = await getData(
          'tenant',
          `/api/Tenant/get-domain?TenantID=${id?.tenantId}`,
        );
        console.log(resposne);
        setApiData(resposne);
        setFormData((prevData) => ({
          ...prevData,
          tenantDomainId: resposne.tenantDomainId || 0,
          domainName: resposne.domainName || '',
          apikey: resposne.apikey || '',
          googleAuthKey: resposne.googleAuthKey || '',
          microsoftSecretKey: resposne.microsoftSecretKey || '',
          identityProvider: resposne.googleAuthKey != '' ? 'g' : 'm',
          // resposne.identityProvider || '', // keep this reset if you want to force re-selection
        }));
        setIsSSOEnabled(resposne?.isSingleSignOnEnable);
      } catch (err) {
        console.log(err);
      }
    })();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // const isValid = Object.keys(formData).every((key) => {
    //   const fieldName = key as keyof FormFields;
    //   validateField(fieldName, formData[fieldName]);
    //   return !errors[fieldName];
    // });

    // if (isValid) {
    //   if (image) {
    if (formData.identityProvider !== '') {
      (async () => {
        try {
          const resposne: any = await postData(
            'tenant',
            `/api/Tenant/save-domain`,
            {
              tenantDomainId: formData.tenantDomainId,
              tenantId: id?.tenantId,
              googleAuthKey: formData.googleAuthKey,
              microsoftSecretKey:
                formData.googleAuthKey === ''
                  ? formData.microsoftSecretKey
                  : '',
              domainName: formData.domainName,
              apikey: formData.apikey,
              status: 1,
              createdBy: id?.id,
              modifiedBy: id?.id,
              isSocialMediaLogin: isSSOEnabled,
              isSingleSignOnEnable: isSSOEnabled,
            },
          );
          console.log(resposne);
          toast.success('Tenant Domain Successfully Added!');
        } catch (err) {
          console.log(err);
          toast.error('Something went wrong!');
        }
      })();
    }
    handleNext();
    // }
    // }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    setFormData((prevData: any) => ({
      ...prevData,
      [fieldName]: value,
    }));

    validateField(fieldName, value);
  };

  const validateField = (name: keyof FormFields, value: string) => {
    let errorMessage = '';

    switch (name) {
      case 'domainName':
        if (
          !/^(https?:\/\/)?(www\.)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/.*)?$/.test(
            value,
          )
        ) {
          errorMessage = 'Invalid domain name';
        } else {
          errorMessage = '';
        }
        break;
    }

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: errorMessage,
    }));
  };

  const handleChangeSelect = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
      googleAuthKey: value === 'g' ? apiData.googleAuthKey || '' : '',
      microsoftSecretKey: value === 'm' ? apiData.microsoftSecretKey || '' : '',
    }));
  };

  const providerOptions = [
    { label: 'Select provider', value: '' },
    { label: 'Google', value: 'g' },
    { label: 'Microsoft', value: 'm' },
  ];

  return (
    <div className="inner-form">
      <div className="form-container has-sticky-btn">
        <div className="inner-form-section">
          <h3>Single Sign-On (SSO)</h3>
          <p>
            Single Sign-On (SSO) simplifies user authentication by allowing
            access to multiple applications using one set of login credentials.
            Follow this step-by-step guide to enable SSO during the registration
            process.
          </p>
          <div className="MuiGrid-container">
            <div className="form-group flex items-center gap-2">
              <span className="form-label ">
                Do you want to enable single sign-on?
                <span style={{ color: 'red' }}>*</span>{' '}
                <InfoTooltip title="Enable Single Sign-On" />
              </span>
              <SwitchConcent className='input-switch'
                checked={isSSOEnabled}
                onChange={handleToggleChange}
              />
            </div>
          </div>
        </div>
        {isSSOEnabled && (
          <>
            <div className="form-group">
              <label htmlFor="#Identity" className="form-label">
                Select Your Identity Provider
                <span style={{ color: 'red' }}>*</span>
              </label>

              <SearchableSelect
                name="identityProvider"
                options={providerOptions}
                value={formData.identityProvider}
                onChange={handleChangeSelect}
                error={!!errors.identityProvider}
                placeholder="Select provider"
                searchConfig={{
                  placeholder: 'Search provider',
                }}
              />
            </div>
            {formData.identityProvider === 'g' && (
              <div className="form-group">
                <label htmlFor="#Identity" className="form-label">
                  Google Auth Key <InfoTooltip title="Google Auth Key" />
                </label>
                <TextField
                  type="email"
                  color="info"
                  autoComplete="false"
                  placeholder="Enter google auth key"
                  size="small"
                  name="googleAuthKey"
                  value={formData.googleAuthKey}
                  onChange={handleChange}
                  error={!!errors.googleAuthKey}
                  helperText={errors.googleAuthKey}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <img alt="micro" src={AuthIcon} />
                      </InputAdornment>
                    ),
                    autoComplete: 'new-password',
                  }}
                />
              </div>
            )}
            {formData.identityProvider === 'm' && (
              <div className="form-group">
                <label htmlFor="#Identity" className="form-label">
                  Microsoft Secret Key{' '}
                  <InfoTooltip title="Microsoft Secret Key" />
                </label>
                <TextField
                  type="email"
                  color="info"
                  autoComplete="false"
                  placeholder="Enter your Microsoft Secret Key"
                  size="small"
                  name="microsoftSecretKey"
                  value={formData.microsoftSecretKey}
                  onChange={handleChange}
                  error={!!errors.microsoftSecretKey}
                  helperText={errors.microsoftSecretKey}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <img alt="micro" src={AuthIcon} />
                      </InputAdornment>
                    ),
                    autoComplete: 'new-password',
                  }}
                />
              </div>
            )}
            {(formData.identityProvider === 'm' ||
              formData.identityProvider === 'g') && (
                <>
                  <div className="form-group">
                    <label htmlFor="#Identity" className="form-label">
                      API Key <InfoTooltip title="API Key" />
                    </label>
                    <TextField
                      type="text"
                      color="info"
                      autoComplete="false"
                      placeholder="Enter API Key"
                      size="small"
                      name="apikey"
                      value={formData.apikey}
                      onChange={handleChange}
                      error={!!errors.apikey}
                      helperText={errors.apikey}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={APIKeyIcon} />
                          </InputAdornment>
                        ),
                        autoComplete: 'new-password',
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="#Identity" className="form-label">
                      Domain Name <InfoTooltip title="Domain Name" />
                    </label>
                    <TextField
                      type="text"
                      color="info"
                      autoComplete="false"
                      placeholder="https://www.business.com"
                      size="small"
                      name="domainName"
                      value={formData.domainName}
                      onChange={handleChange}
                      error={!!errors.domainName}
                      helperText={errors.domainName}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <img alt="micro" src={DomainIcon} />
                          </InputAdornment>
                        ),
                        autoComplete: 'new-password',
                      }}
                    />
                  </div>
                </>
              )}
          </>
        )}
        <div className="btn-column device-sticky-btn">
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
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
      </div>
    </div>
  );
};
