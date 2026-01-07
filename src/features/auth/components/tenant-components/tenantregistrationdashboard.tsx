import { Box } from '@mui/material';

import Slider from './slidertenantimages';
import TenantStepper from './tenantstepper';

export const TenantRegistration = () => {
  return (
    <Box>
      <div className="inner-page-title" style={{ backgroundColor: 'white' }}>
        <h3>Continue Setting Up Your Business Profile</h3>
      </div>
      <div className="inner-page-container flex tenant-registration">
        <div className="content-area">
          <TenantStepper />
        </div>
        <Slider />
      </div>
    </Box>
  );
};
