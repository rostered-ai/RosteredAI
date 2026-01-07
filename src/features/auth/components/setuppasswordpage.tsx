import { CircularProgress, InputAdornment, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import Messages from '@/constants/messages';
import { API_BASE_URL, getDataEmail, postData } from '@/services/apiservices';
import Regex from '@/utils/regex';

import Logo from '../../../../src/assets/logo (2).png';
import iconEye from '../../../assets/iconEye.svg';

import { useValidateToken } from './api/validate-token';
import { PasswordForgotSuccess } from './password-sucesss-forgot';
import { PasswordSuccess } from './passwordsuccess';

interface FormFields {
  new_password: string;
  confirm_password: string;
}

export const SetupPasswordPage = () => {
  const [success, setSuccess] = useState<boolean | null>(false);
  const [responseId, setResponseId] = useState<number>();
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState('');

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FormFields>({
    new_password: '',
    confirm_password: '',
  });
  const [validate, setValidate] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [enableValidation, setEnableValidation] = useState(false);
  const [isNew, setIsNew] = useState();
  const handleClickShowPassword = (event: any) => {
    event.preventDefault();
    setShowPassword((prev) => !prev);
  };

  const handleClickShowConfirPassword = (event: any) => {
    event.preventDefault();
    setShowConfirm((prev) => !prev);
  };

  const handleGetEmail = (userId: any) => {
    (async () => {
      try {
        const response: any = await getDataEmail(
          'user',
          `/api/user/getuseremailbyid/${userId}`,
        );
        setEmail(response.data);
      } catch (err) {
        console.error(err);
      }
    })();
  };
  const validateToken = useValidateToken({
    mutationConfig: {
      onSuccess: () => {
        setValidate(false);
      },

      onError: (data: any) => {
        console.log(data.response.data.message);
        setValidate(true);
        toast.error(
          'This password reset link has expired. Please request a new link to reset your password.',
        );

        // setUserData([]);
        // setTotalData(0);
      },
    },
  });
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tenantId = urlParams.get('tenant-id');
    const userId = urlParams.get('user-id');
    const token = urlParams.get('reset-token');
    const IsNew: any = urlParams.get('IsNew');
    setIsNew(IsNew);
    if (userId && token) {
      validateToken.mutate({
        data: {
          UserId: userId,
          resetToken: token,
        },
      });
    }
    handleGetEmail(userId);
    if (tenantId) setTenantId(tenantId);
    if (userId) setUserId(userId);
  }, []);

  const [errors, setErrors] = useState<{
    new_password: string;
    confirm_password: string;
  }>({
    new_password: '',
    confirm_password: '',
  });

  const validateField = (field: string, value: string) => {
    if (!enableValidation) return;

    if (field === 'new_password') {
      if (!value) {
        setErrors((prev) => ({
          ...prev,
          new_password: Messages.SET_NEW_PASSWORD.newPassword.required,
        }));
      } else if (value.length < 8 || !Regex.password.test(value)) {
        setErrors((prev) => ({
          ...prev,
          new_password: Messages.SET_NEW_PASSWORD.newPassword.strength,
        }));
      } else {
        setErrors((prev) => ({ ...prev, new_password: '' }));
      }

      // Also validate confirm_password if it has a value
      if (formData.confirm_password) {
        if (value !== formData.confirm_password) {
          setErrors((prev) => ({
            ...prev,
            confirm_password:
              Messages.SET_NEW_PASSWORD.confirmPassword.mismatch,
          }));
        } else {
          setErrors((prev) => ({ ...prev, confirm_password: '' }));
        }
      }
    }

    if (field === 'confirm_password') {
      if (!value) {
        setErrors((prev) => ({
          ...prev,
          confirm_password: Messages.SET_NEW_PASSWORD.confirmPassword.required,
        }));
      } else if (value !== formData.new_password) {
        setErrors((prev) => ({
          ...prev,
          confirm_password: Messages.SET_NEW_PASSWORD.confirmPassword.mismatch,
        }));
      } else {
        setErrors((prev) => ({ ...prev, confirm_password: '' }));
      }
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: string,
  ) => {
    const value = e.target.value;

    // Update form data
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (!enableValidation) return;

    if (enableValidation) {
      validateField(field, value);
    }
  };

  const handlePasswordCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setEnableValidation(true);

    // Re-validate fields on submit
    const newPasswordError = !formData.new_password
      ? Messages.SET_NEW_PASSWORD.newPassword.required
      : formData.new_password.length < 8 ||
          !Regex.password.test(formData.new_password)
        ? Messages.SET_NEW_PASSWORD.newPassword.strength
        : '';

    const confirmPasswordError = !formData.confirm_password
      ? Messages.SET_NEW_PASSWORD.confirmPassword.required
      : formData.new_password !== formData.confirm_password
        ? Messages.SET_NEW_PASSWORD.confirmPassword.mismatch
        : '';

    // Update all errors
    setErrors({
      new_password: newPasswordError,
      confirm_password: confirmPasswordError,
    });

    // Prevent API call if errors exist
    if (newPasswordError || confirmPasswordError) return;

    // ✅ Passed all validation
    setLoading(true);
    try {
      const response: any = await postData(
        'identity',
        `/api/TenantPassword/tenant-password`,
        {
          userID: userId,
          tenantId: tenantId,
          modifiedBy: userId,
          password: formData.confirm_password,
        },
      );

      if (response === -1) {
        setSuccess(false);
        setErrors((prev) => ({
          ...prev,
          new_password:
            'Your new password must be different from your current password.',
        }));
      } else if (response > 0) {
        setSuccess(true);
        setResponseId(response);
      }

      // Optional: navigate to another page
    } catch (err: any) {
      setSuccess(false);
      console.error(err);
      if (err?.response?.status === 400) {
        toast.error(err.response.data.title);
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="page-container login-page bg-primary-light">
      <div className="login-container">
        <div className="login-logo">
          <img src={Logo} alt="Logo" />
        </div>
        {success ? (
          <div className="login-form">
            {isNew == 0 ? (
              <PasswordForgotSuccess />
            ) : (
              <PasswordSuccess email={email} />
            )}
          </div>
        ) : (
          <div className="login-form">
            <form onSubmit={handlePasswordCreate}>
              <div className="group-space">
                <h3>Set a New Password</h3>
                <p>
                  Create a strong password. Your password should be at least 8
                  characters long, with a mix of letters, numbers, and symbols.
                </p>
              </div>
              <hr />
              <div className="group-space">
                <div className="form-container">
                  <div className="form-group">
                    <label htmlFor="#subheader" className="form-label">
                      New Password <span style={{ color: 'red' }}>*</span>
                    </label>
                    <TextField
                      placeholder="Create a new password"
                      name="new_password"
                      inputProps={{ tabIndex: 1 }}
                      size="small"
                      disabled={loading}
                      value={formData.new_password}
                      type={showPassword ? 'text' : 'password'}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        handleChange(e, 'new_password')
                      }
                      helperText={errors.new_password}
                      error={!!errors.new_password}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <button
                              type="button"
                              tabIndex={4}
                              onClick={handleClickShowPassword}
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
                        autoComplete: 'new-password',
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="#subheader" className="form-label">
                      Confirm New Password{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <TextField
                      placeholder="Re-enter your new password"
                      name="confirm_password"
                      size="small"
                      disabled={loading}
                      value={formData.confirm_password}
                      type={showConfirm ? 'text' : 'password'}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        handleChange(e, 'confirm_password')
                      }
                      helperText={errors.confirm_password}
                      inputProps={{ tabIndex: 2 }}
                      error={!!errors.confirm_password}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <button
                              disabled={loading}
                              type="button"
                              tabIndex={5}
                              onClick={handleClickShowConfirPassword}
                            >
                              <img
                                style={{
                                  filter: !showConfirm
                                    ? 'grayscale(1)'
                                    : 'none',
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
                </div>
              </div>
              <hr />
              <div className="group-space">
                <div className="btn-container btn-gap flex flex-row-reverse">
                  <Button
                    disabled={loading || validate}
                    type="submit"
                    variant="default"
                    tabIndex={3}
                    onClick={handlePasswordCreate}
                    className="btn btn-primary"
                  >
                    {loading ? <CircularProgress size="1rem" /> : `Submit`}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
