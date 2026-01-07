import {
  CircularProgress,
  Divider,
  InputAdornment,
  styled,
  TextField,
  Typography,
} from '@mui/material';
import { useGoogleLogin } from '@react-oauth/google';
import { jwtDecode, JwtPayload } from 'jwt-decode';
import { useEffect, useState } from 'react';
import MicrosoftLogin from 'react-microsoft-login';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import { ConfirmationDialog } from '@/components/ui/dialog';
import {
  LoginInput,
  loginWithEmailAndPasswordAI,
  microsoftLoginAI,
  SocialMediaLoginInput,
} from '@/lib/auth';

import Logo from '../../../../src/assets/LogoMain.png';
import IconEmail from '../../../assets/IconEmail.svg';
import iconEye from '../../../assets/iconEye.svg';
import logoGoogle from '../../../assets/logoGoogle.svg';
import logoMicrosoft from '../../../assets/logoMicrosoft.svg';

import classes from './LoginMain.module.css';

interface ExtendedJwtPayload extends JwtPayload {
  email: string;
}

const CustomDivider = styled(Divider)(() => ({
  '& .MuiDivider-wrapper': {
    padding: '0px',
  },
}));

export const LoginMain = () => {
  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState('');

  const [passwordError, setPasswordError] = useState('');
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const handleClickShowPassword = (event: any) => {
    event.preventDefault();
    setShowPassword((prev) => !prev);
  };

  const handleEmailChange = (e: any) => {
    const newEmail = e.target.value;
    setEmail(newEmail);

    if (!newEmail) {
      setEmailError('Email is required');
    } else if (!/\S+@\S+\.\S+/.test(newEmail)) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError('');
    }
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tenantId = urlParams.get('tenant-id');
    const userId = urlParams.get('user-id');
    const resetToken = urlParams.get('reset-token');

    if (tenantId || userId) {
      navigate(
        `/auth/new-password?tenant-id=${tenantId}&user-id=${userId}&reset-token=${resetToken}`,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePasswordChange = (e: any) => {
    const newPassword = e.target.value;
    setPassword(newPassword);

    if (!newPassword) {
      setPasswordError('Password is required');
    } else if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters');
    } else {
      setPasswordError('');
    }
  };

  const validateForm = () => {
    let isValid = true;

    if (!email) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    } else if (email.length > 30) {
      setEmailError('Max characters exceeded');
    }

    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      isValid = false;
    } else if (password.length > 30) {
      setPasswordError('Max characters exceeded');
    }

    return isValid;
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();
    handleTenantLogin();
  };

  const handleTenantLogin = () => {
    if (validateForm()) {
      (async () => {
        setLoading(true);
        try {
          const loginInput: LoginInput = {
            email: email,
            password: password,
          };
          const response = await loginWithEmailAndPasswordAI(loginInput);

          setLoading(false);
          if (response?.data?.defaultRole.toUpperCase() === 'SYSADMIN') {
            toast.success('Logged in Successfully!');
            navigate('/admin', {
              replace: true,
            });
          } else if (response?.data?.defaultRole.toUpperCase() === 'EMPLOYEE') {
            toast.success('Logged in Successfully!');
            navigate('/staff', {
              replace: true,
            });
          } else {
            toast.success('Logged in Successfully!');
            navigate('/app', {
              replace: true,
            });
          }
        } catch (err: any) {
          toast.error(err?.response?.data?.message);
          setLoading(false);
        }
      })();
    }
  };

  const handleMicrosoftLogin = async (err: any, data: any) => {
    if (err) {
      toast.error('There is some issue with your Microsoft Login');
      console.log(err);
      return;
    }
    const loginInput: SocialMediaLoginInput = {
      email: data.account.username,
      token: '',
    } as SocialMediaLoginInput;
    if (data) {
      const response = await microsoftLoginAI(loginInput);
      if (response?.data) {
        toast.success('Logged in Successfully!');
        navigate('/app', {
          replace: true,
        });
      } else {
        toast.error(response?.message);
        navigate('/auth/register', {
          replace: true,
        });
      }
    }
  };

  const handleGoogleLogin = async (credential: any) => {
    const credentialToken = credential.credential || '';

    const credentialResponseDecoded =
      jwtDecode<ExtendedJwtPayload>(credentialToken);

    const loginInput: SocialMediaLoginInput = {
      email: credentialResponseDecoded.email,
      token: '',
    } as SocialMediaLoginInput;

    if (credential) {
      const response = await microsoftLoginAI(loginInput);
      if (response?.data) {
        toast.success('Logged in Successfully!');
        navigate('/app', {
          replace: true,
        });
      } else {
        toast.error(response?.message);
        navigate('/auth/register?email=' + credentialResponseDecoded.email, {
          replace: true,
        });
      }
    }
  };

  const login = useGoogleLogin({
    onSuccess: (tokenResponse) => handleGoogleLogin(tokenResponse),
    onError: () => toast.error('There is some issue with your Google Login!'),
  });

  return (
    <div
      className={`${classes.loginMain} px-8 py-9 sm:px-4 sm:py-8 md:p-8 lg:px-8 lg:py-16 xl:px-8 xl:py-16 2xl:px-8 2xl:py-16`}
    >
      <div className={`login-container mx-auto max-w-xl`}>
        <div className="mb-8">
          <img className="mx-auto" src={Logo} alt="Logo" />
        </div>
        <div className="sm:rounded-4 md:rounded-8 lg:rounded-8 xl:rounded-8 mx-auto rounded-3xl bg-white px-4 py-8 shadow-[0_3px_24px_rgba(141,141,141,0.25)] sm:px-4 sm:py-8 md:p-8 lg:p-8 xl:p-8 2xl:rounded-3xl 2xl:p-8">
          <h5 className={classes.loginPageTitle}>Login</h5>
          <p className="mt-3">
            Please log in with your credentials to access your account.
          </p>
          <hr className="-mx-4 my-8 sm:-mx-4 sm:my-8 md:-mx-8 md:my-8 lg:-mx-8 lg:my-8 xl:-mx-8 xl:my-8 2xl:-mx-8 2xl:my-8" />
          <form className={classes.loginFormScrollable} onSubmit={handleSubmit}>
            <div>
              <label htmlFor="#Your-email" className="text-sm">
                Email Address
              </label>
              <TextField
                margin="dense"
                fullWidth
                placeholder="Enter Your Email Address"
                type="email"
                color="info"
                sx={{
                  borderRadius: '10px',
                  marginBottom: 3,
                  '& .MuiInputBase-root': {
                    borderRadius: '10px',
                    height: '50px',
                  },
                }}
                disabled={loading}
                size="small"
                value={email}
                onChange={handleEmailChange}
                error={!!emailError}
                helperText={emailError}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <img alt="Email Icon" src={IconEmail} />
                    </InputAdornment>
                  ),
                }}
                inputProps={{
                  maxLength: 50,
                }}
              />
            </div>
            <div>
              <label htmlFor="#Your-Password" className="text-sm">
                Enter Your Password
              </label>
              <TextField
                fullWidth
                margin="dense"
                disabled={loading}
                type={showPassword ? 'text' : 'password'}
                color="info"
                autoComplete="false"
                placeholder="Enter Your Password"
                size="small"
                sx={{
                  borderRadius: 5,
                  '& .MuiInputBase-root': {
                    borderRadius: '10px',
                    height: '50px',
                  },
                }}
                inputProps={{
                  maxLength: 30,
                }}
                value={password}
                onChange={handlePasswordChange}
                error={!!passwordError}
                helperText={passwordError}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <button
                        type="button"
                        onClick={(e: any) => handleClickShowPassword(e)}
                      >
                        <img
                          style={{
                            filter: !showPassword ? 'grayscale(1)' : 'none',
                          }}
                          alt="Eye Icon"
                          src={iconEye}
                        />
                      </button>
                    </InputAdornment>
                  ),
                  autoComplete: 'new-password',
                }}
              />
            </div>
            <Link
              to="/auth/forgot-password"
              className={`${classes.fontSubheaderorbutton} cursor-pointer text-[deepskyblue] ${loading && 'pointer-events-none'}`}
            >
              Forgot Password?
            </Link>

            <hr className="-mx-4 my-8 sm:-mx-4 sm:my-8 md:-mx-8 md:my-8 lg:-mx-8 lg:my-8 xl:-mx-8 xl:my-8 2xl:-mx-8 2xl:my-8" />
            <Button
              type="submit"
              variant="default"
              className="mb-5 inline-flex h-[51px] w-full items-center justify-center gap-2.5 rounded-[10px] bg-primaryBlue px-[30px] py-5 font-dm"
              disabled={loading}
            >
              {loading ? (
                <CircularProgress
                  className={classes.circularProgress}
                  size={20}
                />
              ) : (
                'Login'
              )}
            </Button>

            <MicrosoftLogin
              clientId="52ce8f9b-7856-468d-a82a-25b55aca7078"
              className="microsoft-login-button"
              // eslint-disable-next-line react/no-children-prop
              authCallback={(err, data) => {
                handleMicrosoftLogin(err, data);
              }}
            >
              <Button
                type="button"
                disabled={loading}
                variant="default"
                icon={
                  <img
                    alt="Microsoft Logo"
                    className="absolute left-4 top-3"
                    src={logoMicrosoft}
                  />
                }
                className="relative mb-5 h-[50px] w-full rounded-[10px] bg-[#222222] font-dm shadow-[0px_24px_40px_-8px_rgba(1,173,239,0.10)] hover:bg-black"
              >
                Sign In With Microsoft
              </Button>
            </MicrosoftLogin>

            <Button
              type="button"
              disabled={loading}
              icon={
                <img
                  alt="google Logo"
                  className="absolute left-4 top-3"
                  src={logoGoogle}
                />
              }
              onClick={() => login()}
              variant="default"
              className="relative h-[50px] w-full rounded-[10px] border border-[#222222] bg-white font-dm text-black hover:bg-slate-50"
            >
              Sign In With Google
            </Button>

            <Typography
              variant="body2"
              align="center"
              sx={{ mt: 2.5, mb: 2.5 }}
            >
              <CustomDivider className={classes.loginPageDivider}>
                <span className="inline-flex h-[30px] items-center justify-center rounded-20px border border-[#222222]/10 bg-white p-2.5 font-bold  opacity-90">
                  OR
                </span>
              </CustomDivider>
            </Typography>
            <Link to="/auth/register">
              <Button
                disabled={loading}
                variant="ghost"
                // eslint-disable-next-line tailwindcss/no-custom-classname
                className="h-[50px] w-full rounded-[10px]  bg-transparent font-dm text-sm font-bold uppercase text-primaryBlue hover:bg-transparent hover:text-primaryBlue"
              >
                Create Your Business
              </Button>
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
};
