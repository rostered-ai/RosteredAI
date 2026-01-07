/* eslint-disable import/no-unresolved */
import { Grid, InputAdornment, TextField } from '@mui/material';

import PercentageIcon from '@/assets/PercentageIcon.svg';

export const ReportingForm = () => (
  <div>
    <div className="inner-form-section">
      <Grid
        container
        rowSpacing={1}
        columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <label
              htmlFor="#abc"
              className="form-label large-form-label"
            >
              On-cost percentage
            </label>
            <TextField
              placeholder="0"
              type="text"
              color="info"
              size="small"
              name="locationName"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <img alt="micro" src={PercentageIcon} />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <p className="input-note">Add additional cost for all salaries and wages. This will show up on the Schedule screen and on the Schedule vs Timesheet vs Sales report.Add additional cost for all salaries and wages. This will show up on the Schedule screen and on the Schedule vs Timesheet vs Sales report.</p>
          </div>
          <div className="form-group">
            <label
              htmlFor="#abc"
              className="form-label large-form-label"
            >
              Default open/empty shift cost (per hour)
            </label>
            <TextField
              placeholder="0"
              type="text"
              color="info"
              size="small"
              name="locationName"
            />
            <p className="input-note">Open/empty shifts are included in schedules hours and costs using this default hourly cost. Disable this in Business settings.</p>
          </div>
        </Grid>
      </Grid>
      <div className="btn-column">
        <Grid
          container
          rowSpacing={1}
          columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
            <div className="btn-container btn-gap flex">
              <button
                className="btn btn-primary btn-medium whitespace-nowrap"
              // onClick={button.onClick}
              >
                Save & Update
              </button>
            </div>
          </Grid>
        </Grid>
      </div>
    </div>
  </div>
);
