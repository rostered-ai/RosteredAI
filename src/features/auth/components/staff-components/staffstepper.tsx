import * as React from 'react';
import { StepConnector, styled } from '@mui/material';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';

import { AddStaffEmployeeDtails } from './addstaffemployeedetails';
import { AddStaffPayConditions } from './addstaffpayconditions';
import { AddStaffReviewDtails } from './addstaffreviewdetails';
import { useSwitchTabs } from './reuseablestores';
import { useNavigate } from 'react-router-dom';
import { usePermissionContext } from '@/context/permission-context';

const steps = ['Employee Details', 'Finalise Contracts', 'Confirm & Onboard'];

export function StaffSteps() {
  const { hasPermission, ready } = usePermissionContext();
  const [activeStep, setActiveStep] = React.useState(0);
  const { changeTab } = useSwitchTabs();
  const [skipped, setSkipped] = React.useState(new Set<number>());
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!ready) return;

    const allowed = hasPermission('StaffManagement.StaffManagement', 'manage');

    if (!allowed) {
      navigate('/no-access', { replace: true });
    }
  }, [ready, hasPermission, navigate]);

  const isStepSkipped = (step: number) => {
    return skipped.has(step);
  };

  const handleNext = () => {
    let newSkipped = skipped;
    if (isStepSkipped(activeStep)) {
      newSkipped = new Set(newSkipped.values());
      newSkipped.delete(activeStep);
    }

    setActiveStep((prevActiveStep) => prevActiveStep + 1);
    setSkipped(newSkipped);
  };

  const handleBack = () => {
    activeStep === 0
      ? navigate('/app/add-new-staff')
      : setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const DottedConnector = styled(StepConnector)(() => ({
    '& .MuiStepConnector-line': {
      borderTopStyle: 'dotted',
      borderTopWidth: 2,
      borderTopColor: '#222222',
    },
  }));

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
      <div className="form-steps !pl-7 !pt-8">
        <Stepper connector={<DottedConnector />} activeStep={activeStep}>
          {steps.map((label, index) => {
            const stepProps: { completed?: boolean } = {};
            const labelProps: {
              optional?: React.ReactNode;
            } = {};
            if (isStepSkipped(index)) {
              stepProps.completed = false;
            }

            const isStepCompleted = activeStep > index;

            return (
              <Step
                className={
                  activeStep === index
                    ? 'step-active'
                    : isStepCompleted
                      ? 'step-completed'
                      : ''
                }
                key={label}
                {...stepProps}
              >
                <StepLabel
                  StepIconComponent={() => (
                    <div className={`flex items-center gap-2`}>
                      {isStepCompleted && (
                        <svg
                          width="13"
                          height="10"
                          viewBox="0 0 13 10"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M11.195 0.959985L12.609 2.37398L6.55 8.43298C6.158 8.82498 5.636 9.04098 5.082 9.04098C4.528 9.04098 4.006 8.82499 3.614 8.43198L0 4.81798L1.414 3.40399L5.029 7.01798C5.054 7.04298 5.111 7.04198 5.137 7.01798L11.196 0.958984L11.195 0.959985Z"
                            fill="white"
                          ></path>
                        </svg>
                      )}
                      <span
                        className={`${isStepCompleted ? 'step-label-color' : ''}`}
                      >
                        {index + 1}
                      </span>
                    </div>
                  )}
                  {...labelProps}
                >
                  <span
                    className={`${isStepCompleted ? 'step-label-color' : ''}`}
                  >
                    {label}
                  </span>
                </StepLabel>
              </Step>
            );
          })}
        </Stepper>
      </div>

      <React.Fragment>
        {activeStep === 0 ? (
          <AddStaffEmployeeDtails
            handleNext={handleNext}
            handleBack={handleBack}
          />
        ) : activeStep === 1 ? (
          <AddStaffPayConditions
            handleNext={handleNext}
            handleBack={handleBack}
          />
        ) : (
          activeStep === 2 && <AddStaffReviewDtails />
        )}
      </React.Fragment>
    </>
  );
}
