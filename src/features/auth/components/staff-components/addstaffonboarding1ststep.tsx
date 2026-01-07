import { Chip, Grid } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { API_BASE_URL, postData } from '@/services/apiservices';

import Staff2 from '../../../../assets/ImportBulk2.svg';
import Staff3 from '../../../../assets/ManualStaff3.svg';
import Staff1 from '../../../../assets/Paperless1.svg';
import RecommendedSvg from '../../../../assets/recommendedSvgIcon.svg';
import classes from '../tenant-components/TenantRegistrationMain.module.css';

import { useStaffSwitcher, useSwitchTabs } from './reuseablestores';

// eslint-disable-next-line import/order
import { getUserAI } from '@/lib/auth';

export const AddStaffOnboarding1stStep = () => {
  const { selectStaff, changeStaffValue } = useStaffSwitcher();
  const { changeTab } = useSwitchTabs();
  const id = getUserAI();
  const navigate = useNavigate();

  return (
    <div className="new-employee-container">
      <span className={classes.businessDetailsTitle}>
        Select Way to Add New Employee
      </span>
      <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
        {[
          {
            img: Staff1,
            content: {
              heading: 'Paperless onboarding',
              body: 'Collect personal and bank information from your employees, digitally',
            },
          },
          {
            img: Staff2,
            content: {
              heading: 'Import bulk staff',

              body: 'Import staff from your payroll software or by uploading a CSV',
            },
          },
          {
            img: Staff3,
            content: {
              heading: 'Add Manually',

              body: 'Fill Form and ',
              body2: 'Create New Profile',
            },
          },
        ].map((value, index) => {
          return (
            <Grid key={index} item xs={12} sm={4} md={4} lg={4} xl={4}>
              <button
                className={`!cursor-pointer new-employee-box hover:cursor-default ${selectStaff === index ? 'selected' : ''}`}
                key={index}
                onClick={() => {
                  changeStaffValue(index);
                }}
              >
                {index === 0 && (
                  <Chip
                    size="small"
                    color="warning"
                    icon={
                      <img
                        height={14}
                        width={14}
                        src={RecommendedSvg}
                        alt="chip-recommended"
                        className="m-auto"
                      />
                    }
                    label="Recommended"
                    variant="outlined"
                  />
                )}
                <div>
                  <img src={value.img} alt="staff-icons" />
                  <div>
                    <p className="new-employee-title">
                      {value.content.heading}
                    </p>
                    <p className="new-employee-content">{value.content.body}</p>
                    <p className="new-employee-content">
                      {value.content.body2}
                    </p>
                  </div>
                </div>
              </button>
            </Grid>
          );
        })}
      </Grid>
      <div className="btn-container btn-gap flex">
        <button
          className="btn btn-dark"
          onClick={() => {
            navigate('/app/staff-registration');
            changeStaffValue(0);
          }}
        >
          Back
        </button>
        <button
          className="btn btn-primary"
          onClick={() => {
            if (selectStaff === 0) {
              navigate('/app/add-new-paperless-staff');
              // changeTab(1);
            } else if (selectStaff === 1) {
              navigate('/app/staff-onboard');
            } else if (selectStaff === 2) {
              navigate('/app/manual-staff-enroll');
            }
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
};
