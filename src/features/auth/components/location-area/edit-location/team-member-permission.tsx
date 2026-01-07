/* eslint-disable import/no-unresolved */
import { Grid, MenuItem, Select } from '@mui/material';

import DownBlueIcon from '@/assets/DownBlueIcons.svg';
import SwitchConcent from '@/components/ui/switch/switch';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { durationThresholdOptions } from '@/constants/AllSelectOptions';

export const TeamMemberPermissions = () => (
  <div className='form-container'>
    <div className="inner-form-section">
      <Grid
        container
        rowSpacing={1}
        columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <div className='switch-container'>
              <label htmlFor="openShiftRequests" className="form-label large-form-label">
                Create and Edit Timesheets
              </label>
              <SwitchConcent className='input-switch'
              //   checked={isSSOEnabled}
              //   onChange={handleToggleChange}
              />
            </div>
            <p className="input-note">Allow team members to create and edit their timesheets via the web or mobile app.</p>
          </div>
          <div className="form-group">
            <div className='switch-container'>
              <label htmlFor="openShiftRequests" className="form-label large-form-label">
                Update Timesheets During Shifts
              </label>
              <SwitchConcent className='input-switch'
              //   checked={isSSOEnabled}
              //   onChange={handleToggleChange}
              />
            </div>
            <p className="input-note">Allow team members to make timesheet updates while they are active on shift.</p>
          </div>
          <div
            className="form-group">
            <div className='switch-container'>
              <label htmlFor="displayLocation" className="form-label large-form-label">
                Clock in anytime before the shift{' '}
              </label>
              <SwitchConcent className='input-switch'
              //   checked={isSSOEnabled}
              //   onChange={handleToggleChange}
              />
            </div>
            <p className="input-note">Permit early clock-ins before the scheduled shift start time.</p>
          </div>
          <div className="form-group">
            <label htmlFor="lockChanges" className="form-label large-form-label">
              How early team members can start shifts (minutes)
            </label>

            {/* <SearchableSelect
              name="weekStartDay"
              options={durationThresholdOptions}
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
              <MenuItem value="Never">15</MenuItem>
              <MenuItem value="After24Hours">20</MenuItem>
              <MenuItem value="After48Hours">25</MenuItem>
              <MenuItem value="After1Week">30</MenuItem>
            </Select>
            <p className="input-note">Set how many minutes early a team member is allowed to clock in before their scheduled shift.</p>
          </div>
          <div className="form-group">
            <div className='switch-container'>
              <label htmlFor="displayLocation" className="form-label large-form-label">
                Wrap up breaks sooner
              </label>
              <SwitchConcent className='input-switch'
              //   checked={isSSOEnabled}
              //   onChange={handleToggleChange}
              />
            </div>
            <p className="input-note">Allow team members to end their breaks early and resume work before the scheduled time.</p>
          </div>
        </Grid>
      </Grid>
    </div>
  </div>
);
