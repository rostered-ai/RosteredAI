/* eslint-disable import/no-unresolved */
import { Grid, MenuItem, Select } from '@mui/material';

import DownBlueIcon from '@/assets/DownBlueIcons.svg';
import SwitchConcent from '@/components/ui/switch/switch';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { shiftRemovalNotificationOptions } from '@/constants/AllSelectOptions';

export const UnscheduledShift = () => (
  <div className='form-container'>
    <div className="inner-form-section">
      <Grid
        container
        rowSpacing={1}
        columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <label htmlFor="lockChanges" className="form-label large-form-label">
              Link Unscheduled Timesheets to Scheduled Shifts
            </label>

            {/* <SearchableSelect
              name="weekStartDay"
              options={shiftRemovalNotificationOptions}
              value={'weekStartDay'}
              onChange={handleChangeSelect}
              error={!!errors.weekStartDay}
              placeholder="Select weekStartDay"
            /> */}

            <Select
              defaultValue="Never"
              size="small"
              color="info"
              name="lockChanges"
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
              <MenuItem value="Never">Never</MenuItem>
              <MenuItem value="After24Hours">After 7 Days</MenuItem>
              <MenuItem value="After48Hours">After 3 Days</MenuItem>
              <MenuItem value="After1Week">After 1 Day</MenuItem>
            </Select>
            <p className='input-note'>Automatically associate unscheduled timesheets with a scheduled shift if they match the same location or area. 'Best Fit' links timesheets starting up to 8 hours before or after the scheduled shift.</p>
          </div>
          <div className="form-group">
            <label htmlFor="lockChanges" className="form-label large-form-label">
              Allow Time Drift Matching
            </label>

            {/* <SearchableSelect
              name="weekStartDay"
              options={shiftRemovalNotificationOptions}
              value={'weekStartDay'}
              onChange={handleChangeSelect}
              error={!!errors.weekStartDay}
              placeholder="Select weekStartDay"
            /> */}

            <Select
              defaultValue="Never"
              size="small"
              color="info"
              name="lockChanges"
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
              <MenuItem value="Never">Never</MenuItem>
              <MenuItem value="After24Hours">After 7 Days</MenuItem>
              <MenuItem value="After48Hours">After 3 Days</MenuItem>
              <MenuItem value="After1Week">After 1 Day</MenuItem>
            </Select>
            <p className='input-note'>Set the acceptable time range (drift) for linking unscheduled timesheets to scheduled shifts based on start/end time differences.</p>
          </div>
          <div className="form-group">
            <div className='switch-container'>
              <label htmlFor="displayLocation" className="form-label large-form-label">
                Require Training for Unscheduled Clock-ins
              </label>
              <SwitchConcent className='input-switch'
              //   checked={isSSOEnabled}
              //   onChange={handleToggleChange}
              />
            </div>
            <p className='input-note'>All team members must complete required training before clocking into unscheduled shifts in areas with training requirements—even if they're marked as preferred.</p>
          </div>
        </Grid>
      </Grid>
    </div>
  </div>
);
