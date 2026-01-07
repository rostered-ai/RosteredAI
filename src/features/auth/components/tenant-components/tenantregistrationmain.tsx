import { Grid } from '@mui/material';

import Logo from '../../../../assets/LogoMain.png';

import { TenantRegistrationMain } from './tenantregisterusermain';

export const TenantRegistration = () => {
  return (
    <div className="page-container login-page bg-primary-light flex items-center">
      <div className="register-container">
        <Grid
          direction="row-reverse"
          container
          rowSpacing={1}
          columnSpacing={{ xs: 1, sm: 2, md: 3 }}
        >
          <Grid
            sx={{ alignSelf: 'center' }}
            item
            xs={12}
            sm={12}
            md={12}
            lg={5}
            xl={5}
          >
            <div className="login-logo">
              <img src={Logo} alt="Logo" />
            </div>
          </Grid>
          <Grid item xs={12} sm={12} md={12} lg={7} xl={7}>
            <div className="login-form register-form">
              <TenantRegistrationMain />
            </div>
          </Grid>
        </Grid>
      </div>
    </div>
  );
};
