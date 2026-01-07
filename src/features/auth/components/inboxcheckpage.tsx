import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/button';

import VerifiedIcon from '../../../assets/InboxCheck.svg';

export const InboxCheckPage = ({ email }: { email: string }) => {
  const navigate = useNavigate();

  const handleClick = (e: any) => {
    e.preventDefault();
    const subject = 'Hello';
    const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(subject)}`;
    window.location.href = mailtoLink;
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
      <div className="group-space !pt-3 text-center">
        <h3>Please check your inbox.</h3>
        <p>
          Password reset instructions have been sent to your email. Please check
          your inbox.
        </p>
      </div>
      <hr />
      <div className="group-space">
        <div className="btn-container btn-gap flex flex-row-reverse">
          <Button
            type="button"
            variant="default"
            onClick={handleClick}
            className="btn btn-primary"
          >
            Check Your Email
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate('/')}
            className="btn btn-outline-dark btn-none"
          >
            Back to Login
          </Button>
        </div>
      </div>
    </div>
  );
};
