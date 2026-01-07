import {
  Box,
  Step,
  StepConnector,
  StepLabel,
  Stepper,
  styled,
  Typography,
} from '@mui/material';
import React from 'react';

import IconCompleted from '../../../../assets/IconCompletedStep.svg';
import classes from '../tenant-components/TenantRegistrationMain.module.css';

const steps = ['Add Location', 'Other Details'];
export const locationstepper = () => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [activeStep] = React.useState(0);
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [skipped] = React.useState(new Set<number>());
  // const id = getUserAI();
  // eslint-disable-next-line react-hooks/rules-of-hooks
  // const { reRenderTable } = useAPITrigger();
  // const [finalLocations, setFinalLocations] = React.useState([]);

  const isStepSkipped = (step: number) => {
    return skipped.has(step);
  };

  // const handleNext = () => {
  //   let newSkipped = skipped;
  //   if (isStepSkipped(activeStep)) {
  //     newSkipped = new Set(newSkipped.values());
  //     newSkipped.delete(activeStep);
  //   }

  //   setActiveStep((prevActiveStep) => prevActiveStep + 1);
  //   setSkipped(newSkipped);
  // };

  // const handleBack = () => {
  //   activeStep === 0
  //     ? navigator('/')
  //     : setActiveStep((prevActiveStep) => prevActiveStep - 1);
  // };

  const DottedConnector = styled(StepConnector)(() => ({
    '& .MuiStepConnector-line': {
      borderTopStyle: 'dotted',
      borderTopWidth: 2,
      borderTopColor: '#222222',
    },
  }));
  return (
    <Box>
      <div style={{ padding: '24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography
            className={classes.font}
            marginBottom={0}
            variant="h5"
            gutterBottom
          >
            New Location
          </Typography>
        </div>
      </div>
      <div
        style={{
          border: 0,
          opacity: 0.1,
          borderTop: '1px solid #222',
        }}
      ></div>
      <Stepper
        sx={{ paddingBottom: '2rem' }}
        connector={<DottedConnector />}
        activeStep={activeStep}
      >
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
              key={label}
              sx={{
                height: '38px',
                border:
                  activeStep === index
                    ? '2px solid #01ADEF' // Blue border for active steps
                    : '1px rgba(34, 34, 34, 0.30) solid', // Default border
                borderRadius: ' 50px',
                padding: '6px 17px 10px 17px',
                backgroundColor: isStepCompleted ? 'black' : 'none', // Black background for completed steps
                color:
                  activeStep === index
                    ? '#01ADEF'
                    : isStepCompleted
                      ? '#fff'
                      : 'black',
                '& .MuiStepLabel-root': {
                  color:
                    activeStep === index
                      ? '#01ADEF'
                      : isStepCompleted
                        ? '#fff'
                        : 'black', // Adjusting label color
                },
              }}
              {...stepProps}
            >
              <StepLabel
                StepIconComponent={() => (
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {isStepCompleted && (
                      <img src={IconCompleted} alt="steps-completed" />
                    )}
                    <span style={{ marginBottom: '3px' }}>{index + 1}</span>
                  </div>
                )}
                {...labelProps}
              >
                <span
                  style={{
                    color:
                      activeStep === index
                        ? '#01ADEF'
                        : isStepCompleted
                          ? '#fff'
                          : 'black',
                  }}
                >
                  {label}
                </span>
              </StepLabel>
            </Step>
          );
        })}
      </Stepper>
    </Box>
  );
};
