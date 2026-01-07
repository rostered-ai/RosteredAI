/* eslint-disable import/no-unresolved */
import { Grid, MenuItem, Select } from '@mui/material';

import DownBlueIcon from '@/assets/DownBlueIcons.svg';
import SwitchConcent from '@/components/ui/switch/switch';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { shiftRemovalNotificationOptions } from '@/constants/AllSelectOptions';

export const TimeSheetAppoving = () => (
  <div className='form-container'>
    <div className="inner-form-section">
      <Grid
        container
        rowSpacing={1}
        columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <label htmlFor="lockChanges" className="form-label large-form-label">
              Automatic Timesheet Approval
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
            <p className='input-note'>Automatically approve timesheets if they align with the scheduled shift or fall within the defined grace period.</p>
          </div>
          <div className="form-group">
            <div className='switch-container'>
              <label htmlFor="displayLocation" className="form-label large-form-label">
                Timesheet Rounding (Auto)
              </label>
              <SwitchConcent className='input-switch'
              //   checked={isSSOEnabled}
              //   onChange={handleToggleChange}
              />
            </div>
            <p className="input-note">Enable automatic rounding of start times, end times, and breaks based on the preferences below.</p>
          </div>
          <div className="form-group">
            <div className='switch-container'>
              <label htmlFor="displayLocation" className="form-label large-form-label">
                Adjust to scheduled start time if earlier{' '}
              </label>
              <SwitchConcent className='input-switch'
              //   checked={isSSOEnabled}
              //   onChange={handleToggleChange}
              />
            </div>
            <p className="input-note">If enabled, early clock-ins will be rounded to the scheduled start time. Later clock-ins will follow the rounding rule below.</p>
          </div>
          <div className="form-group">
            <label htmlFor="lockChanges" className="form-label large-form-label">
              Start Time Adjustment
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
            <p className='input-note'>Set how early or late start times are rounded. Later rounding may reduce payable hours.</p>
          </div>
          <div className="form-group">
            <div className='switch-container'>
              <label htmlFor="displayLocation" className="form-label large-form-label">
                Adjust to scheduled end time if delayed
              </label>
              <SwitchConcent className='input-switch'
              //   checked={isSSOEnabled}
              //   onChange={handleToggleChange}
              />
            </div>
            <p className="input-note">Round late clock-outs to the scheduled end time. Early clock-outs will follow the end time rounding rule below.</p>
          </div>
          <div className="form-group">
            <label htmlFor="lockChanges" className="form-label large-form-label">
              End Time Adjustment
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
            <p className='input-note'>Set how early or late end times are rounded. Earlier rounding may reduce total hours paid.</p>
          </div>
          <div className="form-group">
            <div className='switch-container'>
              <label htmlFor="displayLocation" className="form-label large-form-label">
                Round break duration if it's shorter than scheduled{' '}
              </label>
              <SwitchConcent className='input-switch'
              //   checked={isSSOEnabled}
              //   onChange={handleToggleChange}
              />
            </div>
            <p className="input-note">Automatically round short breaks up to the scheduled duration. Longer breaks will follow the rule set below.</p>
          </div>
          <div className="form-group">
            <label htmlFor="lockChanges" className="form-label large-form-label">
              Break Time Rounding Adjustment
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
            <p className='input-note'>Define how short or long breaks are rounded. Later rounding may reduce payable time.</p>
          </div>
        </Grid>
      </Grid>
    </div>
  </div>
);
