/* eslint-disable import/no-unresolved */
import { Grid, MenuItem, Select } from '@mui/material';

import DownBlueIcon from '@/assets/DownBlueIcons.svg';
import SwitchConcent from '@/components/ui/switch/switch';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { shiftRemovalNotificationOptions } from '@/constants/AllSelectOptions';

export const TimeSheetIssues = () => (
  <div className='form-container'>
    <div className="inner-form-section">
      <Grid
        container
        rowSpacing={1}
        columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
          <div className="form-group">
            <label htmlFor="lockChanges" className="form-label large-form-label">
              Flag Shift Time Variance{' '}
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
            <p className='input-note'>Alert managers if the recorded shift start or end time differs from the scheduled time.</p>
          </div>
          <div className="form-group">
            <label htmlFor="lockChanges" className="form-label large-form-label">
              Flag Break Duration Variance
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
              <MenuItem value="Never">Always</MenuItem>
              <MenuItem value="After24Hours">Only if shorter</MenuItem>
              <MenuItem value="After48Hours">Only if longer</MenuItem>
              <MenuItem value="After1Week">Custom threshold</MenuItem>
            </Select>
            <p className='input-note'>Alert managers when the actual break taken differs from the scheduled break duration.</p>
          </div>
        </Grid>
      </Grid>
    </div>
  </div>
);
