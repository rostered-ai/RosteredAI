import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InviteIcon from '@/assets/InviteCardIcon.svg';
import { getUserAI } from '@/lib/auth';
import { useGetInviteRequests } from '../api/get-invite-link-counts';

const InviteLinkRequestCard: React.FC = () => {
  const [count, setCount] = useState<number>(0);
  const navigate = useNavigate();
  const id = getUserAI();
  const queryParams = useMemo(
    () => ({
      TenantId: id?.tenantId,
      page: '1',
      PageSize: '10',
    }),
    [],
  );

  const { data, isLoading } = useGetInviteRequests({
    queryParams,
  });

  useEffect(() => {
    setCount(data?.totalRecords || 0);
  }, []);

  if (isLoading || count === 0) {
    return null;
  }

  return (
    <div className="invite-link-notification flex flex-wrap items-center justify-between">
      <div className="invite-link-container flex flex-wrap items-center">
        <div className="invite-link-icon">
          <img src={InviteIcon} alt="Invite Icon" />
        </div>
        <div className="invite-link-content">
          <p className='invite-link-count'>{count} Invite Link Request{count > 1 ? 's' : ''}</p>
          <p className='invite-link-status'>Pending Approval</p>
        </div>
      </div>
      <button className="btn btn-primary btn-small" onClick={() => navigate('/app/invite-link-request')} >VIEW</button>
    </div>
  );
};

export default InviteLinkRequestCard;
