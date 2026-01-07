import Box from '@mui/material/Box';
import * as React from 'react';

import { AddStaffOnboardQuestions } from './addstaffonboardquestions';

export default function StaffStepperOnboarding() {
  return (
    <Box sx={{ width: '100%' }}>
      <React.Fragment>
        <AddStaffOnboardQuestions />
      </React.Fragment>
    </Box>
  );
}
