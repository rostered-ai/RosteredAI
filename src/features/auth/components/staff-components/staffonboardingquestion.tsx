import { Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import { AddStaffOnboardQuestions } from './addstaffonboardquestions';

export const StaffQuestionDashboard = () => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const navigate = useNavigate();
  return (
    <>
      <div className="inner-page-title flex bg-white">
        <div className="page-title-text">
          <h3>Onboarding Questions</h3>
        </div>
        <div className="page-title-buttons flex">
          <button
            className="btn btn-light mobile-full-width"
            onClick={() => navigate('/app/add-new-staff')}
          >
            Onboard New Staff
          </button>
          <button
            className="btn btn-light mobile-full-width"
            onClick={() => navigate('/app/staff-onboard')}
          >
            Onboarding History
          </button>
        </div>
      </div>

      <div className="inner-page-container">
        <AddStaffOnboardQuestions />
      </div>
    </>
  );
};
