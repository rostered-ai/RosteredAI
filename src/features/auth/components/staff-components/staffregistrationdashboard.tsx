/* eslint-disable check-file/filename-naming-convention */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { getUserAI } from '@/lib/auth';
import { postDataWithoutPayload } from '@/services/apiservices';

import { AddStaffOnboarding1stStep } from './addstaffonboarding1ststep';
import { useSwitchTabs } from './reuseablestores';
import { usePermissionContext } from '@/context/permission-context';

export const StaffRegisterStep1Dashboard = () => {
  const { changeTab } = useSwitchTabs();
  const navigate = useNavigate();
  const { hasPermission, ready } = usePermissionContext();
  const [showImages, setShowImage] = useState(false);
  const id = getUserAI();
  const [link, setLink] = useState('');

  useEffect(() => {
    if (!ready) return;

    const allowed = hasPermission('StaffManagement.StaffManagement', 'manage');

    if (!allowed) {
      navigate('/no-access', { replace: true });
    }
  }, [ready, hasPermission, navigate]);

  useEffect(() => {
    (async () => {
      try {
        const response: any = await postDataWithoutPayload(
          'notification',
          `/invite-staff-unique-link?TenantID=${id?.tenantId}`,
        );
        setLink(response);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  return (
    <>
      <div
        className="inner-page-title flex"
        style={{ backgroundColor: 'white' }}
      >
        <div className="page-title-text">
          <h3>Add Staff</h3>
        </div>
        <div className="page-title-buttons flex">
          <button
            className="btn btn-light mobile-full-width"
            onClick={() => {
              navigate('/app/staff-onboard');
              changeTab(0);
            }}
          >
            Onboarding History
          </button>
          <button
            className="btn btn-light mobile-full-width"
            onClick={() => {
              navigate('/app/staff-question');
              changeTab(0);
            }}
          >
            Onboarding Questions
          </button>
        </div>
      </div>
      <div className="inner-page-container flex">
        <div className="content-area">
          <AddStaffOnboarding1stStep />
          {/* {staffTabId === 0 ? <AddStaffOnboarding1stStep /> : <StaffSteps />} */}
        </div>
        <div
          className={`${showImages ? 'show-imagesbar' : ''} side-advertise new-employee-advertise`}
          style={{ minHeight: '10px' }}
        >
          <button
            onClick={() => setShowImage((prev) => !prev)}
            className=" side-advertise-btn"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M7 14C3.134 14 0 10.866 0 7C0 3.134 3.134 0 7 0C10.866 0 14 3.134 14 7C14 10.866 10.866 14 7 14ZM7 12.6C10.0928 12.6 12.6 10.0928 12.6 7C12.6 3.9072 10.0928 1.4 7 1.4C3.9072 1.4 1.4 3.9072 1.4 7C1.4 10.0928 3.9072 12.6 7 12.6ZM6.3 9.1H7.7V10.5H6.3V9.1ZM7.7 7.94857V8.4H6.3V7.35C6.3 6.96339 6.61339 6.65 7 6.65C7.57988 6.65 8.05 6.17988 8.05 5.6C8.05 5.0201 7.57988 4.55 7 4.55C6.49061 4.55 6.06592 4.91276 5.97016 5.39404L4.59712 5.11942C4.82046 3.99643 5.8114 3.15 7 3.15C8.3531 3.15 9.45 4.2469 9.45 5.6C9.45 6.70985 8.71199 7.64736 7.7 7.94857Z"
                fill="white"
              ></path>
            </svg>
          </button>
          <div className="side-advertise-slider text-center">
            <div className="MuiBox-root">
              <img
                src="/src/assets/invite-link.svg"
                alt=""
                style={{ maxWidth: '100%', height: 'auto', margin: '0px auto' }}
              />
              <h5 className="advertise-title">Invite with a unique link</h5>
              <p className="advertise-content">
                Don&apos;t know your team&apos;s email addresses? Share the
                unique link below to get your team onto your Deputy workplace
                faster. To keep things secured, you will need to approve each
                request.
              </p>
              <a
                // href={link}
                // title={link}
                className="btn btn-white"
                onClick={() => {
                  navigator.clipboard.writeText(link);
                  toast.success('Link Copied Successfully!');
                }}
                style={{
                  cursor: 'pointer',
                }}
              >
                <span className="pointer-events-none">
                  {link.substring(0, 30)}
                </span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M5.27117 4.118V1.87179C5.27117 1.45827 5.6064 1.12305 6.01991 1.12305H15.0048C15.4183 1.12305 15.7535 1.45827 15.7535 1.87179V12.3541C15.7535 12.7677 15.4183 13.1029 15.0048 13.1029H12.7586V15.3484C12.7586 15.7623 12.4217 16.0978 12.0047 16.0978H3.03009C2.61374 16.0978 2.27637 15.7649 2.27637 15.3484L2.27831 4.86739C2.27839 4.45352 2.61528 4.118 3.03216 4.118H5.27117ZM3.77566 5.61548L3.77399 14.6003H11.2611V5.61548H3.77566ZM6.76865 4.118H12.7586V11.6054H14.256V2.62052H6.76865V4.118Z"
                    fill="#01ADEF"
                  />
                </svg>
              </a>
              <a href="#" title="How invite links work" className="link">
                How invite links work
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
