import { CircularProgress, InputAdornment, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import { getData, postData } from '@/services/apiservices';
import Logo from '@/assets/logo (2).png';
import { FieldLimits } from '@/constants/fieldLimits';
import InfoTooltip from '@/components/ui/tooltip/tooltip';
import { Spinner } from '@/components/ui/spinner';

export const EmailVerifyOTPScreen = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(60); // 60 seconds countdown
  const [canResend, setCanResend] = useState(false);

  // Parse URL params
  const urlParams = new URLSearchParams(window.location.search);
  const tenantId = urlParams.get('tenant-id');
  const userId = urlParams.get('user-id');
  const email = urlParams.get('email');
  const emailId = urlParams.get('email-id');

  // Countdown timer for resend
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => {
        setResendTimer(resendTimer - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendTimer]);

  // Validate URL params on mount
  useEffect(() => {
    if (!tenantId || !userId || !email || !emailId) {
      toast.error('Invalid verification link.');
      navigate('/');
    }
  }, [tenantId, userId, email, emailId, navigate]);

  const validateOTP = (value: string): boolean => {
    if (!value.trim()) {
      setOtpError('OTP is required');
      return false;
    }

    if (!/^\d+$/.test(value)) {
      setOtpError('OTP must contain only numbers');
      return false;
    }

    if (value.length < 4 || value.length > 6) {
      setOtpError('Please enter a valid OTP');
      return false;
    }

    setOtpError('');
    return true;
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, ''); // Only allow digits
    setOtp(value);

    // Clear error on change
    if (otpError) {
      setOtpError('');
    }
  };

  const handleResendOTP = async () => {
    if (!canResend || isResending) return;

    const data = {
      email: email,
      tblUserId: userId,
      tblTenantId: tenantId,
      createBy: userId,
    };

    try {
      setIsResending(true);
      const response: any = await postData('user', `/sent-otp-email`, data);

      if (response) {
        toast.success('OTP resent successfully!');
        // Reset timer
        setResendTimer(60);
        setCanResend(false);
        // Optionally update emailId in URL if new one is returned
        if (response !== emailId) {
          const newUrl = `/invite-link-email-verify?user-id=${userId}&tenant-id=${tenantId}&email=${email}&email-id=${response}`;
          window.history.replaceState(null, '', newUrl);
        }
      }
    } catch (error) {
      console.error('Error resending OTP:', error);
      toast.error('Failed to resend OTP. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateOTP(otp)) {
      return;
    }

    const data = {
      otp: otp,
      tblUserEmailOtpId: emailId,
    };

    try {
      setIsSubmitting(true);
      const response: any = await postData('user', `/verify-otp`, data);

      if (response) {
        toast.success('Email verified successfully!');
        setOtpError('');
        navigate(
          `/invite-link-details-add?user-id=${userId}&tenant-id=${tenantId}&email=${email}&verify-email=true`,
        );
      } else {
        setOtpError('Invalid OTP. Please try again.');
        toast.error('Invalid OTP. Please check and try again.');
      }
    } catch (error: any) {
      console.error('Error verifying OTP:', error);
      const errorMessage =
        error?.response?.data?.message ||
        'Failed to verify OTP. Please try again.';
      setOtpError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimer = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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
                <h3>Verify Your Email</h3>
                <p>
                  We've sent a verification code to <strong>{email}</strong>.
                  Please enter the code below to continue.
                </p>
              </div>
              <hr />
              <div className="group-space">
                <div className="form-container">
                  <div className="form-group">
                    <label htmlFor="otp" className="form-label">
                      Verification Code <span style={{ color: 'red' }}>*</span>{' '}
                      <InfoTooltip title="Enter the OTP sent to your email" />{' '}
                    </label>
                    <TextField
                      id="otp"
                      placeholder="Enter OTP"
                      type="text"
                      name="otp"
                      size="small"
                      value={otp}
                      disabled={isSubmitting}
                      onChange={handleOtpChange}
                      helperText={otpError}
                      error={!!otpError}
                      slotProps={{
                        input: {
                          inputProps: {
                            maxLength: 6,
                            inputMode: 'numeric',
                            pattern: '[0-9]*',
                          },
                        },
                      }}
                    />
                  </div>

                  {/* Resend OTP Section */}
                  <div className="-mt-2 mb-6">
                    {canResend ? (
                      <button
                        type="button"
                        onClick={handleResendOTP}
                        disabled={isResending}
                        className="text-primaryBlue font-normal text-base hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isResending ? 'Resending...' : 'Resend'}
                      </button>
                    ) : (
                      <span className=" text-sm">
                        Resend OTP in {formatTimer(resendTimer)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <hr />
              <div className="group-space">
                <div className="btn-container btn-gap max-w-32">
                  <Button
                    disabled={isSubmitting || !otp.trim()}
                    type="submit"
                    variant="default"
                    className="btn btn-primary"
                  >
                    {isSubmitting ? <CircularProgress size={20} /> : 'Verify'}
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
