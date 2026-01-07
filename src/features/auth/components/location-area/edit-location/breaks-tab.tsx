/* eslint-disable import/no-unresolved */
import { Grid, MenuItem, Select } from '@mui/material';

import DownBlueIcon from '@/assets/DownBlueIcons.svg';
import SwitchConcent from '@/components/ui/switch/switch';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { shiftRemovalNotificationOptions } from '@/constants/AllSelectOptions';

export const BreaksTab = () => (
  <div className='form-container'>
    <div className="inner-form-section">
      <Grid
        container
        rowSpacing={1}
        columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <div className='switch-container'>
              <label htmlFor="displayLocation" className="form-label large-form-label">
                Auto-Include Scheduled Breaks on Clock-Out
              </label>
              <SwitchConcent className='input-switch'
              //   checked={isSSOEnabled}
              //   onChange={handleToggleChange}
              />
            </div>
            <p className='input-note'>Automatically add any unrecorded scheduled breaks to the timesheet at clock-out. Note: If team members don't have edit permissions, they won't be able to remove these breaks afterwards.</p>
          </div>
          <div className="form-group">
            <div className='switch-container'>
              <label htmlFor="displayLocation" className="form-label large-form-label">
                Flag Short or Missed Breaks in Timesheets
              </label>
              <SwitchConcent className='input-switch'
              //   checked={isSSOEnabled}
              //   onChange={handleToggleChange}
              />
            </div>
            <p className='input-note'>Show a warning when a scheduled break is shorter than expected or completely missed.</p>
          </div>
          <div className="form-group">
            <label htmlFor="lockChanges" className="form-label large-form-label">
              Paid Meal Breaks
            </label>

            {/* <SearchableSelect
              name="weekStartDay"
              options={shiftRemovalNotificationOptions}
              value={'weekStartDay'}
              onChange={handleChangeSelect}
              error={!!errors.weekStartDay}
              placeholder="Select weekStartDay"
            />
             */}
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
            <p className='input-note'>Specify if meal breaks are paid. In most cases, it's recommended to use 'Rest breaks' for paid time.</p>
          </div>
        </Grid>
      </Grid>
    </div>
  </div>
);
