// eslint-disable-next-line check-file/filename-naming-convention
import Box from '@mui/material/Box';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import * as React from 'react';
import { useNavigate } from 'react-router-dom';

import { AddStaffEmployeeDtails } from './addstaffemployeedetails';
import { AddStaffPayConditions } from './addstaffpayconditions';
import { AddStaffReviewDtails } from './addstaffreviewdetails';
import { AddStaffThankyouPage } from './addstaffthankyoupage';

const steps = ['Employee Details', 'Finalise Contracts', 'Confirm & Onboard'];

export default function StaffStepperEmployee() {
  const [activeStep, setActiveStep] = React.useState(2);
  const [skipped, setSkipped] = React.useState(new Set<number>());
  const navigator = useNavigate();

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

  return (
    <Box sx={{ width: '100%' }}>
      <Stepper style={{ paddingBottom: '2rem' }} activeStep={activeStep}>
        {steps.map((label, index) => {
          const stepProps: { completed?: boolean } = {};
          const labelProps: {
            optional?: React.ReactNode;
          } = {};
          if (isStepSkipped(index)) {
            stepProps.completed = false;
          }
          return (
            <Step key={label} {...stepProps}>
              <StepLabel {...labelProps}>{label}</StepLabel>
            </Step>
          );
        })}
      </Stepper>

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
        ) : activeStep === 2 ? (
          <AddStaffReviewDtails
          // handleNext={handleNext}
          // handleBack={handleBack}
          />
        ) : (
          activeStep === 3 && <AddStaffThankyouPage />
        )}
      </React.Fragment>
    </Box>
  );
}
