/* eslint-disable import/no-unresolved */
import { Grid, MenuItem, Select, TextField } from '@mui/material';

import DownBlueIcon from '@/assets/DownBlueIcons.svg';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import {
  breakDurationOptions,
  weekDayOptionsWithPlaceholder,
} from '@/constants/AllSelectOptions';

export const CoreSettingsForm = () => (
  <div className='form-container'>
    <div className="inner-form-section">
      <Grid
        container
        rowSpacing={1}
        columnSpacing={{ xs: 1, sm: 2, md: 3 }}
      >
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <label
              htmlFor="#abc"
              className="form-label large-form-label"
            >
              Week Start Day
            </label>

            {/* <SearchableSelect
              name="weekStartDay"
              options={weekDayOptionsWithPlaceholder}
              value={'weekStartDay'}
              onChange={handleChangeSelect}
              error={!!errors.weekStartDay}
              placeholder="Select weekStartDay"
            /> */}

            <Select
              defaultValue=""
              size="small"
              color="info"
              name="weekStartDay"
              displayEmpty
              fullWidth
              IconComponent={() => (
                <span className='MuiSelect-icon'>
                  <img
                    src={DownBlueIcon}
                    alt="Arrow"
                  />
                </span>
              )}
            >
              <MenuItem value="" disabled>
                Choose starting day of the week
              </MenuItem>
              <MenuItem value="Sunday">Sunday</MenuItem>
              <MenuItem value="Monday">Monday</MenuItem>
              <MenuItem value="Tuesday">Tuesday</MenuItem>
              <MenuItem value="Wednesday">Wednesday</MenuItem>
              <MenuItem value="Thursday">Thursday</MenuItem>
              <MenuItem value="Friday">Friday</MenuItem>
              <MenuItem value="Saturday">Saturday</MenuItem>
            </Select>
            <p className="input-note">Set the first day of the workweek. This affects scheduling and overtime calculations.</p>
          </div>
          <div className="form-group">
            <label
              htmlFor="#abc"
              className="form-label large-form-label"
            >
              Default Shift Duration (hours)
            </label>
            <TextField
              placeholder=" Enter default shift duration in hours"
              type="text"
              color="info"
              size="small"
              name="locationName"
            />
            <p className="input-note">Set the default shift duration used when creating new shifts.</p>
          </div>
          <div className="form-group">
            <label
              htmlFor="#abc"
              className="form-label large-form-label"
            >
              Choose break duration (in minutes)
            </label>

            {/* <SearchableSelect
              name="weekStartDay"
              options={breakDurationOptions}
              value={'weekStartDay'}
              onChange={handleChangeSelect}
              error={!!errors.weekStartDay}
              placeholder="Select weekStartDay"
            /> */}

            <Select
              defaultValue=""
              size="small"
              color="info"
              name="weekStartDay"
              displayEmpty
              fullWidth
              IconComponent={() => (
                <span className='MuiSelect-icon'>
                  <img
                    src={DownBlueIcon}
                    alt="Arrow"
                  />
                </span>
              )}
            >
              <MenuItem value="" disabled>
                Choose break duration (in minutes)
              </MenuItem>
              <MenuItem value="Sunday">15</MenuItem>
              <MenuItem value="Monday">30</MenuItem>
            </Select>
            <p className="input-note">This break duration will be automatically included in all new shifts.</p>
          </div>
        </Grid>
      </Grid>
      <div className="btn-column">
        <Grid
          container
          rowSpacing={1}
          columnSpacing={{ xs: 1, sm: 2, md: 3 }}
        >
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
