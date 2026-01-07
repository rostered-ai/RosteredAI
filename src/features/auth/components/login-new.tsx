import { CircularProgress, InputAdornment, TextField } from '@mui/material';
import { useGoogleLogin } from '@react-oauth/google';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import { FieldLimits } from '@/constants/fieldLimits';
import Messages from '@/constants/messages';
import {
  microsoftLoginAI,
  SocialMediaLoginInput,
  msalInstance,
} from '@/lib/auth';
import Regex from '@/utils/regex';

import Logo from '../../../../src/assets/logo (2).png';
import IconEmail from '../../../assets/IconEmail.svg';
import iconEye from '../../../assets/iconEye.svg';
import logoGoogle from '../../../assets/logoGoogle.svg';
import logoMicrosoft from '../../../assets/logoMicrosoft.svg';

import classes from './LoginMain.module.css';
import { useAppDispatch } from '@/app/hooks';
import { login } from '../authslice';
import { getFirstPermittedRoute } from '@/auth/getFirstPermittedRoute';
import { ROLES } from '@/lib/authorization';
import { UserData } from '../types';

export const LoginMain = () => {
  const dispatch = useAppDispatch();

  const [email, setEmail] = useState('');
  const [gLoginLoading, setGLoading] = useState(false);
  const [MLoginLoading, setMLoading] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState('');

  const [passwordError, setPasswordError] = useState('');
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [enableValidation, setEnableValidation] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(globalThis.location.search);
    const tenantId = urlParams.get('tenant-id');
    const userId = urlParams.get('user-id');
    const resetToken = urlParams.get('reset-token');
    const token = urlParams.get('token');
    const isNew = urlParams.get('IsNew');

    if (tenantId || userId) {
      navigate(
        `/auth/new-password?tenant-id=${tenantId}&user-id=${userId}&reset-token=${resetToken || token}&IsNew=${isNew}`,
      );
    }
  }, []);

  const withLoginGuard = <T extends (...args: any[]) => any>(fn: T) => {
    return (...args: Parameters<T>) => {
      if (loading || gLoginLoading || MLoginLoading) return;
      return fn(...args);
    };
  };

  const GoogleSignInButton = () => {
    const loginz = useGoogleLogin({
      onSuccess: async (response) => {
        console.log('Google Response:', response);

        if (response.access_token) {
          try {
            setGLoading(true);
            // Fetch user info (email, name, profile picture)
            const res = await fetch(
              'https://www.googleapis.com/oauth2/v3/userinfo',
              {
                headers: {
                  Authorization: `Bearer ${response.access_token}`,
                },
              },
            );
            console.log(res);

            const userInfo = await res.json();
            //console.log("User Info:", userInfo);
            //console.log("User Info Email:", userInfo.email);
            const loginInput: SocialMediaLoginInput = {
              email: userInfo.email,
              token: '',
            } as SocialMediaLoginInput;
            const response2 = await microsoftLoginAI(loginInput);
            if (response2?.data) {
              navigate('/app/dashboard', {
                replace: true,
              });
              // setLoading(false);
              setGLoading(false);
            } else {
              toast.error(response2?.message);
              navigate('/auth/register', {
                replace: true,
              });
              // setLoading(false);
              setGLoading(false);
            }
            // onLoginSuccess(userInfo.email); // Pass email to parent component
          } catch (error) {
            console.error('Error fetching user info:', error);
          }
        } else {
          console.error('No access token received.');
        }
      },
      onError: () => console.error('Google Login Failed'),
      scope: 'openid email profile',
    });

    return (
      <Button
        className="btn btn-dark hover:bg-white hover:text-dark"
        type="button"
        variant="default"
        icon={
          <img
            alt="google Logo"
            className="absolute left-3 top-2.5"
            src={logoGoogle}
          />
        }
        disabled={loading || gLoginLoading || MLoginLoading}
        onClick={withLoginGuard(() => loginz())}
      >
        {gLoginLoading ? (
          <CircularProgress className={classes.circularProgress} size={20} />
        ) : (
          'Sign In With Google'
        )}
      </Button>
    );
  };

  const handleClickShowPassword = (event: any) => {
    event.preventDefault();
    setShowPassword((prev) => !prev);
  };

  const validateField = (field: string, value: string): string => {
    switch (field) {
      case 'email':
        if (!value) return Messages.LOGIN.email.required;
        if (!Regex.email.test(value.trim()))
          return Messages.LOGIN.email.invalid;
        if (value.trim().length > 30) return 'Max characters exceeded';
        return '';
      case 'password':
        if (!value) return Messages.LOGIN.password.required;
        if (value.length < 8) return Messages.LOGIN.password.minLength;
        if (value.length > 30) return 'Max characters exceeded';
        return '';
      default:
        return '';
    }
  };

  const handleEmailChange = (e: any) => {
    const newEmail = e.target.value;
    setEmail(newEmail);
    if (enableValidation) {
      setEmailError(validateField('email', newEmail));
    } else {
      setEmailError('');
    }
  };

  const handlePasswordChange = (e: any) => {
    const newPassword = e.target.value;
    setPassword(newPassword);

    if (enableValidation) {
      setPasswordError(validateField('password', newPassword));
    } else {
      setPasswordError('');
    }
  };

  const validateForm = (): boolean => {
    const emailValidation = validateField('email', email);
    const passwordValidation = validateField('password', password);

    setEmailError(emailValidation);
    setPasswordError(passwordValidation);

    return !emailValidation && !passwordValidation;
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();
    setEnableValidation(true);
    if (validateForm()) {
      handleTenantLogin();
    }
  };

  const handleTenantLogin = () => {
    setLoading(true);
    if (validateForm()) {
      handleLoginApiCall();
    }
  };

  const handleLoginApiCall = async () => {
    try {
      setLoading(true);

      const payload = {
        email: email.trim(),
        password: password,
      };

      const result: any = await dispatch(login(payload));

      if (login.fulfilled.match(result)) {
        const response: UserData = result.payload.data;

        toast.success('Login successful');

        // ✅ CORRECT DATA SOURCE
        const rolePermissions =
          response?.rolePermissions?.value?.rolePermission ?? [];

        // Pick first role as active
        const primaryRole =
          rolePermissions.length > 0
            ? String(rolePermissions[0].roleName).toUpperCase()
            : null;

        // SysAdmin shortcut
        if (primaryRole === ROLES.SYSADMIN) {
          navigate('/admin/dashboard', { replace: true });
          return;
        }

        // ✅ pass rolePermissions (not permissions!)
        const firstAllowedRoute = getFirstPermittedRoute(rolePermissions);

        navigate(firstAllowedRoute, { replace: true });
        setLoading(false);
        return;
      }

      if (login.rejected.match(result)) {
        const errorMessage =
          typeof result.payload === 'string' ? result.payload : 'Login failed';
        toast.error(errorMessage as string);
        setLoading(false);
      }

      // if (login.fulfilled.match(result)) {
      //   const response = result.payload?.data;

      //   toast.success('Login successful');

      //   const role = response.defaultRole;
      //   if (role === 'SYSADMIN') {
      //     navigate('/admin/dashboard', { replace: true });
      //   } else if (role === 'EMPLOYEE') {
      //     navigate('/staff/overview', { replace: true });
      //   } else {
      //     navigate('/app/dashboard', { replace: true });
      //   }

      //   setLoading(false);
      //   return;
      // }

      // if (login.rejected.match(result)) {
      //   const message = result.payload as string;
      //   toast.error(message || 'Login failed');
      //   setLoading(false);
      // }
    } catch (error: any) {
      toast.error(error?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleMicrosoftLogin = async () => {
    try {
      setMLoading(true);
      await msalInstance.initialize();

      const response = await msalInstance.loginPopup({
        scopes: ['user.read'],
      });

      const email = response.account?.username;
      if (email) {
        const loginInput = {
          email,
          token: response.idToken,
        };
        const result = await microsoftLoginAI(
          loginInput as SocialMediaLoginInput,
        );

        if (result?.data) {
          navigate('/app/dashboard');
        } else {
          toast.error(result?.message || 'Login failed');
          navigate('/auth/register');
        }
      }
    } catch (err) {
      console.error('Microsoft login failed', err);
      toast.error('There was an issue with Microsoft login.');
    } finally {
      setMLoading(false);
    }
  };

  return (
    <div className="page-container login-page bg-primary-light">
      <div className="login-container">
        <div className="login-logo">
          <img src={Logo} alt="Logo" />
        </div>
        <div className="login-form">
          <form
            onSubmit={withLoginGuard((e: React.FormEvent) => handleSubmit(e))}
          >
            <div className="group-space">
              <h3>Login</h3>
              <p>Please log in with your credentials to access your account.</p>
            </div>
            <hr />
            <div className="group-space">
              <div className="form-container">
                <div className="form-group">
                  <label className="form-label" htmlFor="email-input">
                    Email Address
                  </label>
                  <TextField
                    placeholder="Enter your Email Address"
                    type="text"
                    size="small"
                    disabled={loading || gLoginLoading || MLoginLoading}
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
                      inputProps: {
                        maxLength: FieldLimits.email,
                      },
                    }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="password-input">
                    Enter Your Password
                  </label>
                  <TextField
                    disabled={loading || gLoginLoading || MLoginLoading}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="false"
                    placeholder="Enter your Password"
                    size="small"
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
                      inputProps: {
                        maxLength: FieldLimits.password,
                      },
                    }}
                  />
                  <Link
                    to={
                      loading || gLoginLoading || MLoginLoading
                        ? '#'
                        : '/auth/forgot-password'
                    }
                    onClick={(e) => {
                      if (loading) {
                        e.preventDefault(); // Block navigation
                      }
                    }}
                    className={`link cursor-pointer ${loading ? 'pointer-events-none text-gray-400' : ''}`}
                  >
                    Forgot Password?
                  </Link>
                </div>
              </div>
            </div>
            <hr />
            <div className="group-space">
              <div className="btn-container">
                <Button
                  className="btn btn-primary"
                  type="submit"
                  variant="default"
                  disabled={loading || gLoginLoading || MLoginLoading}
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

                <Button
                  onClick={withLoginGuard(() => handleMicrosoftLogin())}
                  disabled={loading || gLoginLoading || MLoginLoading}
                  className="btn btn-dark hover:bg-white hover:text-dark"
                  variant="default"
                  type="button"
                  icon={
                    <img
                      alt="Microsoft Logo "
                      className="absolute left-3 top-2.5"
                      src={logoMicrosoft}
                    />
                  }
                >
                  {MLoginLoading ? (
                    <CircularProgress
                      className={classes.circularProgress}
                      size={20}
                    />
                  ) : (
                    'Sign In With Microsoft'
                  )}
                </Button>

                <GoogleSignInButton />
              </div>
              <span className="btn-or">
                <span>OR</span>
              </span>
              <div className="text-center">
                <Link
                  to={
                    loading || gLoginLoading || MLoginLoading
                      ? '#'
                      : '/auth/register'
                  }
                  className={`${classes.fontSubheader} register-btn btn ${loading || gLoginLoading || MLoginLoading} && 'pointer-events-none'}`}
                  style={{
                    fontWeight: 700,
                    border: 'none',
                  }}
                >
                  CREATE A BUSINESS ACCOUNT
                </Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
