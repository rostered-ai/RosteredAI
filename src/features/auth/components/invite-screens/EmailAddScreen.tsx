import { CircularProgress, InputAdornment, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import { API_BASE_URL, getData, postData } from '@/services/apiservices';
import Logo from '@/assets/logo (2).png';
import EmailIcon from '@/assets/IconEmail.svg';
import { FieldLimits } from '@/constants/fieldLimits';
import InfoTooltip from '@/components/ui/tooltip/tooltip';
import { Spinner } from '@/components/ui/spinner';

export const EmailAddScreen = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSubmit, setIsSubmit] = useState(false);
  // Parse URL params once
  const urlParams = new URLSearchParams(window.location.search);
  const tenantId = urlParams.get('tenant-id');
  const userId = urlParams.get('guid');
  const existUserId = urlParams.get('user-id');

  useEffect(() => {
    // Validate URL params first
    if (tenantId && existUserId) {
      navigate(
        `/invite-link-details-add?user-id=${existUserId}&tenant-id=${tenantId}&verify-email=true`,
      );
      return;
    }
    if (!tenantId || !userId) {
      toast.error('This invite link is invalid.');
      return;
    }

    // Fetch user data
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const response: any = await getData(
          'tenant',
          `/api/Tenant/get-tenant?ID=${tenantId}`,
        );
        setUserData(response);

        // Pre-fill email if available
      } catch (error) {
        console.error('Error fetching user data:', error);
        toast.error('Failed to load user information.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [tenantId, userId]);

  const validateEmail = (value: string): boolean => {
    if (!value.trim()) {
      setEmailError('Email is required');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setEmailError('Please enter a valid email address');
      return false;
    }

    setEmailError('');
    return true;
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);

    // Clear error on change
    if (emailError) {
      setEmailError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      return;
    }
    const data = {
      email: email,
      // tblUserId: null,
      tblTenantId: tenantId,
      createBy: userId,
    };
    try {
      setIsSubmit(true);
      const response: any = await postData('user', `/sent-otp-email`, data);
      if (response) {
        navigate(
          `/invite-link-email-verify?user-id=${userId}&tenant-id=${tenantId}&email=${email}&email-id=${response}`,
        );
      }
      // Add your API call here
      // const response = await postData('endpoint', { email, tenantId, userId });

      // Navigate to next step
      // navigate('/next-step');

      toast.success('Otp sent successfully!');
    } catch (error) {
      console.error('Error submitting email:', error);
      toast.error('Failed to submit email. Please try again.');
    } finally {
      setIsSubmit(false);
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
            <form onSubmit={handleSubmit}>
              <div className="group-space">
                <h3>{userData?.tenantName} on Rostered.ai</h3>
                <p>
                  Your manager at Shop 13 has invited you to begin using
                  Rostered.ai to make scheduling easier.
                </p>
              </div>
              <hr />
              <div className="group-space">
                <div className="form-container">
                  <div className="form-group">
                    <label htmlFor="email" className="form-label">
                      Email Address <span style={{ color: 'red' }}>*</span>{' '}
                      <InfoTooltip title="Enter Email" />{' '}
                    </label>
                    <TextField
                      id="email"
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
                              <img alt="email icon" src={EmailIcon} />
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
                <div className="btn-container btn-gap max-w-32">
                  <Button
                    disabled={isSubmit || !tenantId || !userId || !email.trim()}
                    type="submit"
                    variant="default"
                    className="btn btn-primary"
                  >
                    {loading ? <CircularProgress size={20} /> : 'Next'}
                  </Button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
