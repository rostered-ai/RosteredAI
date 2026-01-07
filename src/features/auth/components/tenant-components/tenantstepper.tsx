import { StepConnector, styled } from '@mui/material';
import Box from '@mui/material/Box';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import * as React from 'react';
import { useNavigate } from 'react-router-dom';

import { TenantRegistrationArea } from './tenantregistrationarea';
// eslint-disable-next-line
import { TenantRegistrationFormAddAddress } from './tenantregistrationhome';
import { TenantRegistrationLocation } from './tenantregistrationlocation';
import { TenantRegistrationSSO } from './tenantregistrationsso';
import { TenantRegistrationThankYou } from './tenantregistrationthankyou';
import TenantRegistrationAddStaff from './TenantRegistrationAddStaff';

const steps = [
  'Business Details',
  'Set-Up Locations',
  'Set-Up Areas',
  'Add Staff',
  'Enable Single Sign-On (SSO)',
];

export default function HorizontalLinearStepper() {
  const [activeStep, setActiveStep] = React.useState(0);
  const [skipped, setSkipped] = React.useState(new Set<number>());
  const navigator = useNavigate();
  const [finalLocations, setFinalLocations] = React.useState([
    { areas: [{ addTagAndColors: [] }] },
  ]);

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
      ? navigator('/')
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
    <Box sx={{ width: '100%' }}>
      <div className="form-steps">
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
                          />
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
          <TenantRegistrationFormAddAddress
            handleNext={handleNext}
            handleBack={handleBack}
          />
        ) : activeStep === 1 ? (
          <TenantRegistrationLocation
            setFinalLocations={setFinalLocations}
            finalLocations={finalLocations}
            handleNext={handleNext}
            handleBack={handleBack}
          />
        ) : activeStep === 2 ? (
          <TenantRegistrationArea
            finalLocations={finalLocations}
            handleNext={handleNext}
            handleBack={handleBack}
          />
        ) : activeStep === 3 ? (
          <TenantRegistrationAddStaff
            handleNext={handleNext}
            handleBack={handleBack}
          />
        ) : activeStep === 4 ? (
          <TenantRegistrationSSO
            handleNext={handleNext}
            handleBack={handleBack}
          />
        ) : (
          activeStep === 5 && (
            <TenantRegistrationThankYou setActiveStep={setActiveStep} />
          )
        )}
        {/* <div style={{ display: 'flex', alignItems: 'center' }}>
          <Button
            size="large"
            variant="text"
            onClick={handleBack}
            sx={{
              mt: 2,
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
            Back
          </Button>
          <Button
            size="large"
            variant="text"
            onClick={handleNext}
            sx={{
              mt: 2,
              mb: 2,
              ml: 2,
              borderRadius: '10px',
              height: '50px',
              background: 'deepskyblue',
              fontFamily: 'DM Sans, sans-serif',
              fontWeight: 600,
              width: '240px',
              fontSize: 14,
              color: '#ffff',
              boxShadow: '0px 24px 40px -8px rgba(1, 173, 239, 0.2)',
            }}
          >
            Save & Exit
          </Button>
        </div> */}
      </React.Fragment>
    </Box>
  );
}
