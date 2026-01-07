import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/button';

import VerifiedIcon from '../../../assets/ForgotPasswordSuccess.svg';
export const PasswordForgotSuccess = () => {
  const navigate = useNavigate();

  const handleNavigateLogin = () => {
    navigate('/');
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
        <h3>
          Your password <br /> has been successfully set.
        </h3>
        <p>Please log in with your new password.</p>
      </div>
      <hr />
      <div className="group-space">
        <div className="btn-container btn-gap flex flex-row-reverse">
          <Button
            type="submit"
            variant="default"
            onClick={handleNavigateLogin}
            className="btn btn-primary"
          >
            Login Account
          </Button>
        </div>
      </div>
    </div>
  );
};
