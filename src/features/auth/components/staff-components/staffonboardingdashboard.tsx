/* eslint-disable check-file/filename-naming-convention */
import { useNavigate } from 'react-router-dom';

import { AddStaffOnboardTable } from './staffonboardingtable';

export const StaffOnboardDashboard = () => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const navigate = useNavigate();
  return (
    <>
      <div className="inner-page-title flex flex-wrap bg-white">
        <div className="page-title-text">
          <h3>Onboarding History</h3>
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
            onClick={() => navigate('/app/staff-question')}
          >
            Onboarding Questions
          </button>
        </div>
      </div>
      <div className="inner-page-container">
        <AddStaffOnboardTable />
      </div>
    </>
  );
};
