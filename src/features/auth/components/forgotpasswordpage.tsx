import { CircularProgress, InputAdornment, TextField } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import { API_BASE_URL, getData, postData } from '@/services/apiservices';

import Logo from '../../../../src/assets/logo (2).png';
import EmailIcon from '../../../assets/IconEmail.svg';

import { InboxCheckPage } from './inboxcheckpage';
import { FieldLimits } from '@/constants/fieldLimits';
import Messages from '@/constants/messages';
import Regex from '@/utils/regex';

export const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<boolean | null>(false);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [enableValidation, setEnableValidation] = useState(false);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEmail = e.target.value;
    setEmail(newEmail);

    if (!enableValidation) {
      return setEmailError('');
    }

    if (!newEmail) {
      return setEmailError(Messages.FORGOT_PASSWORD.email.required);
    }

    if (!Regex.email.test(newEmail)) {
      return setEmailError(Messages.FORGOT_PASSWORD.email.invalid);
    }
  };

  const handleSubmit = async (event: any) => {
    event.preventDefault();
    setEnableValidation(true);
    if (email.length === 0) {
      setEmailError(Messages.FORGOT_PASSWORD.email.required);
      return;
    } else if (!Regex.email.test(email)) {
      setEmailError(Messages.FORGOT_PASSWORD.email.invalid);
      return;
    } else {
      setLoading(true);
    }

    try {
      const tokenStatus: any = await getData(
        'notification',
        `/is-forgot-password-token-expired?emailId=${email}`,
      );
      if (tokenStatus === 2) {
        console.log('Sending reset link to:');
        const response: any = await postData(
          'notification',
          `/forgot-password-email?EmailID=${email}&IsSetPassword=false`,
          {},
        );
        setSuccess(true);
      } else if (tokenStatus === 1) {
        setEmailError('User is not available, redirecting to registration!');
      } else {
        setEmailError(
          'Reset link has already been sent. You can try again after 1 hour.',
        );
      }
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 400) {
        toast.error(err.response.data.title);
      } else if (err.response?.status === 404) {
        toast.error('Email not registered!');
      } else if (err.response?.status === 500) {
        toast.error('Something went wrong!');
      } else {
        toast.error('Unexpected error occurred.');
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
            <InboxCheckPage email={email} />
          </div>
        ) : (
          <div className="login-form">
            <form onSubmit={handleSubmit}>
              <div className="group-space">
                <h3>Forgot Password?</h3>
                <p>
                  No problem! Enter your registered email address, and
                  we&apos;ll send you instructions to reset it.
                </p>
              </div>
              <hr />
              <div className="group-space">
                <div className="form-container">
                  <div className="form-group">
                    <label htmlFor="#subheader" className="form-label">
                      Email Address
                    </label>
                    <TextField
                      placeholder="Enter Your Email Address"
                      type="email"
                      name="email"
                      size="small"
                      value={email}
                      disabled={loading}
                      onChange={handleEmailChange}
                      helperText={emailError}
                      error={!!emailError}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <img alt="micro" src={EmailIcon} />
                            </InputAdornment>
                          ),
                          inputProps: {
                            maxLength: FieldLimits.email,
                          },
                        },
                      }}
                    />
                  </div>
                </div>
              </div>
              <hr />
              <div className="group-space">
                <div className="btn-container btn-gap flex flex-row-reverse">
                  <Button
                    disabled={loading}
                    type="submit"
                    variant="default"
                    onClick={handleSubmit}
                    className="btn btn-primary"
                  >
                    {loading ? <CircularProgress size="1rem" /> : `Submit`}
                  </Button>
                  <Button
                    disabled={loading}
                    type="button"
                    variant="ghost"
                    onClick={() => navigate('/')}
                    className="btn btn-outline-dark btn-none"
                  >
                    Back to Login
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
