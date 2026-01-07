/* eslint-disable check-file/filename-naming-convention */
import Box from '@mui/material/Box';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import * as React from 'react';
import { useNavigate } from 'react-router-dom';

import { AddStaffEmergencyContact } from './addstaffemergencycontact';
import { AddStaffLocationArea } from './addstafflocationarea';
import { ManualStaffEmployeeDetails } from './addstaffnewemployee';
import { AddStaffPermissionLevels } from './addstaffpermissionlevels';

const steps = [
  'Personal Details',
  'Permission levels',
  'Location/Areas',
  'Emergency Conacts',
];

export default function ManualStaffSteps() {
  const [activeStep, setActiveStep] = React.useState(1);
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
          const stepProps: { completed?: boolean; active?: boolean } = {};
          const labelProps: {
            optional?: React.ReactNode;
          } = {};
          if (isStepSkipped(index)) {
            stepProps.completed = false;
          }
          return (
            <Step
              key={label}
              sx={{
                border: '1px rgba(34, 34, 34, 0.30) solid',
                borderRadius: ' 50px',
                padding: '10px 17px 10px 17px',
              }}
              {...stepProps}
            >
              <StepLabel
                StepIconComponent={() => <span>{index + 1}</span>}
                {...labelProps}
              >
                <span>{label}</span>
              </StepLabel>
            </Step>
          );
        })}
      </Stepper>
      <React.Fragment>
        {activeStep === 0 ? (
          <ManualStaffEmployeeDetails
            handleNext={handleNext}
            handleBack={handleBack}
          />
        ) : activeStep === 1 ? (
          <AddStaffPermissionLevels
            handleNext={handleNext}
            handleBack={handleBack}
          />
        ) : activeStep === 2 ? (
          <AddStaffLocationArea
            handleNext={handleNext}
            handleBack={handleBack}
          />
        ) : (
          activeStep === 3 && (
            <AddStaffEmergencyContact
              handleNext={handleNext}
              handleBack={handleBack}
            />
          )
        )}
      </React.Fragment>
    </Box>
  );
}
