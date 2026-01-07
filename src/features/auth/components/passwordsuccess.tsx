import { CircularProgress } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import { microsoftLoginAI, SocialMediaLoginInput } from '@/lib/auth';

import VerifiedIcon from '../../../assets/SuccessIconEmail.svg';

export const PasswordSuccess = ({ email }: { email: any }) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleTenantLogin = () => {
    setLoading(true);
    (async () => {
      const loginInput: SocialMediaLoginInput = {
        email: email,
        token: '',
      } as SocialMediaLoginInput;
      const response = await microsoftLoginAI(loginInput);
      if (response?.data) {
        setLoading(false);
        toast.success('Logged in Successfully!');
        navigate('/app/tenant-registration', {
          replace: true,
        });
      } else {
        toast.error(response?.message);
        navigate('/auth/register', {
          replace: true,
        });
        setLoading(false);
      }
    })();
  };

  return (
    <div>
      <div className="group-space justify-self-center text-center">
        <img
          src={VerifiedIcon}
          height={135}
          width={135}
          alt="SuccessEmailIcon-icon"
        />
      </div>
      <div className="group-space !pt-2 text-center">
        <h3>Password Set Successfully!</h3>
        <p>
          Your password has been set successfully. Now, proceed to set up your
          business account to get started.
        </p>
      </div>
      <hr />
      <div className="group-space">
        <div className="btn-container btn-gap flex flex-row-reverse">
          <Button
            disabled={loading}
            type="submit"
            variant="default"
            onClick={handleTenantLogin}
            className="btn btn-primary"
          >
            {loading ? (
              <CircularProgress size="1rem" />
            ) : (
              `Finish Setting Up Your Account`
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
