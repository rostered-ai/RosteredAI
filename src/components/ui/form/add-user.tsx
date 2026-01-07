import {
  Button,
  Grid2 as Grid,
  InputAdornment,
  TextField,
} from '@mui/material';

import CloseIcon from '@/assets/CloseIcon.svg';

export const AddUserForm = () => {
  return (
    <div>
      <div className="flex justify-between pb-2">
        <h3>Add User</h3>
        <button>
          <img src={CloseIcon} alt="icon" />
        </button>
      </div>
      <hr />
      <div className="group-space">
        <div className="form-container">
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  First Name
                  <span style={{ color: 'red', marginLeft: '2px' }}>
                    *
                  </span>{' '}
                </label>

                <TextField
                  placeholder="Enter your First Name"
                  type="text"
                  slotProps={{ htmlInput: { maxLength: 31 } }}
                  size="small"
                  name="FirstName"
                />
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  Last Name
                  <span style={{ color: 'red', marginLeft: '2px' }}>
                    *
                  </span>{' '}
                </label>
                <TextField
                  type="text"
                  color="info"
                  autoComplete="false"
                  placeholder="Enter your Last Name"
                  size="small"
                  name="contactPersonLastName"
                  slotProps={{ htmlInput: { maxLength: 31 } }}
                />
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  Email Address
                  <span style={{ color: 'red', marginLeft: '2px' }}>
                    *
                  </span>{' '}
                </label>
                <TextField
                  type="email"
                  autoComplete="false"
                  placeholder="Enter your Email Address"
                  size="small"
                  name="contactEmail"
                  slotProps={{
                    htmlInput: {
                      maxLength: 31,
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  Mobile Number
                  <span style={{ color: 'red', marginLeft: '2px' }}>
                    *
                  </span>{' '}
                </label>
                <TextField
                  type="text"
                  autoComplete="false"
                  placeholder="Enter your Contact Number"
                  size="small"
                  name="contactPhone"
                />
              </div>
            </Grid>
          </Grid>
        </div>
      </div>
      <hr />
      <div className="group-space">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 6, md: 6, lg: 12, xl: 6 }}>
            <div className="btn-container btn-gap flex flex-row-reverse">
              <Button
                style={{
                  width: 160,
                  height: 50,
                  color: '#ffff',
                  fontWeight: 600,
                  position: 'relative',
                  background: 'rgba(1, 173, 239, 1)',
                  boxShadow: '0px 24px 40px -8px rgba(0, 0, 0, 0.20)',
                  borderRadius: 10,
                }}
              >
                Add User
              </Button>
              <Button
                style={{
                  width: 160,
                  height: 50,
                  color: '#ffff',
                  fontWeight: 600,
                  position: 'relative',
                  background: '#222222',
                  boxShadow: '0px 24px 40px -8px rgba(0, 0, 0, 0.20)',
                  borderRadius: 10,
                }}
              >
                Cancel
              </Button>
            </div>
          </Grid>
        </Grid>
      </div>
    </div>
  );
};
