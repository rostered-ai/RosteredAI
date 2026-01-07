import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import 'react-toastify/dist/ReactToastify.css';
import TenantThankyouIcon from '../../../../assets/TenantThankyouIcon.svg';

export const AddStaffThankyouPage = () => {
  const navigate = useNavigate();

  return (
    <div>
      <div
        style={{
          width: '100%',
          height: '100%',
          padding: 40,
          margin: '35px 0px',
          background: '#F8F8F8',
          borderRadius: 20,
        }}
      >
        <div className="thank-you-icon">
          <img
            style={{ margin: 'auto' }}
            src={TenantThankyouIcon}
            alt="thank-you-icon"
          />
          <h3 className="thank-you-message text-center">
            We Have Sent You Invite Link Your Mail Address
          </h3>
          <div
            style={{
              textAlign: 'center',
              color: '#222222',
              fontSize: 16,
              fontFamily: 'DM Sans',
              fontWeight: '400',
              wordWrap: 'break-word',
            }}
          >
            Please review and confirm the employment details below. Upon
            confirmation,
            <br />
            an email with the next steps for onboarding will be sent.
          </div>
        </div>
      </div>
      <Button
        size="large"
        variant="text"
        className="back-to-staff"
        onClick={() => navigate('/app/staff-registration')}
        sx={{
          // mt: 4,
          color: 'white',
          fontSize: 14,
          height: '50px',
          width: '240px',
          borderRadius: '10px',
          fontFamily: 'DM Sans',
          fontWeight: '700',
          textTransform: 'uppercase',
          wordWrap: 'break-word',
          mb: 2,
          background: 'rgba(34, 34, 34, 1)',
        }}
      >
        Back to Staff
      </Button>
    </div>
  );
};
