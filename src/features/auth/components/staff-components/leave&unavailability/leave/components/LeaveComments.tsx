import React from 'react';
import EmptyDataImage from '@/assets/EmptyData.svg';

const LeaveComments: React.FC = () => {
  return (
    <div className="unavailability-details-tab">
      <h5 className="unavailability-details-tab-title">Comments</h5>
      <div className="flex h-full flex-col items-center justify-center">
        <img className="h-72 w-96 " src={EmptyDataImage} alt="No Data Found" />
      </div>
    </div>
  );
};

export default LeaveComments;
