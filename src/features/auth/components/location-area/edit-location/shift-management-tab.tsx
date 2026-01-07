import { Grid2 as Grid, MenuItem, Select, Tooltip } from '@mui/material';

import DownBlueIcon from '@/assets/DownBlueIcons.svg';
import IconTooltip from '@/assets/IconTooltip.svg';
import SwitchConcent from '@/components/ui/switch/switch';

export const ShiftManagementForm = () => (
  <div>
    <div className="inner-form-section">
      <Grid container spacing={1}>
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
          <div className="form-group mt-3">
            <label
              htmlFor="lockChanges"
              className="form-label edit-location-form__label"
            >
              Lock Changes to Shifts
            </label>

            <Select
              defaultValue="Never"
              size="small"
              color="info"
              name="lockChanges"
              displayEmpty
              fullWidth
              IconComponent={() => (
                <img
                  src={DownBlueIcon}
                  alt="Arrow"
                  style={{ marginRight: '17px', cursor: 'pointer' }}
                />
              )}
            >
              <MenuItem value="Never">Never</MenuItem>
              <MenuItem value="After24Hours">After 7 Days</MenuItem>
              <MenuItem value="After48Hours">After 3 Days</MenuItem>
              <MenuItem value="After1Week">After 1 Day</MenuItem>
            </Select>
            <p
              className="edit-location-form__info mt-2"
              style={{ fontSize: '0.7rem', color: '#6c757d' }}
            >
              Shifts will lock after a set time period.
            </p>
          </div>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
          <div className="form-group">
            <label
              htmlFor="shiftNotification"
              className="form-label edit-location-form__label"
            >
              Shift Notification Recipients
            </label>

            <Select
              defaultValue="Best Fit"
              size="small"
              color="info"
              name="shiftNotification"
              displayEmpty
              fullWidth
              IconComponent={() => (
                <img
                  src={DownBlueIcon}
                  alt="Arrow"
                  style={{ marginRight: '17px', cursor: 'pointer' }}
                />
              )}
            >
              <MenuItem value="BestFit">Best Fit</MenuItem>
              <MenuItem value="After24Hours">After 7 Days</MenuItem>
              <MenuItem value="After48Hours">After 3 Days</MenuItem>
              <MenuItem value="After1Week">After 1 Day</MenuItem>
              <MenuItem value="None">None</MenuItem>
            </Select>
            <p
              className="edit-location-form__info mt-2"
              style={{ fontSize: '0.7rem', color: '#6c757d' }}
            >
              Specify who will receive alerts for late check-ins, approvals, or
              shift swaps.
            </p>
          </div>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
          <div className="form-group">
            <label
              htmlFor="notifyRemoved"
              className="form-label edit-location-form__label"
            >
              Notify Team Members When Removed
            </label>

            <Select
              defaultValue="NoNotification"
              size="small"
              color="info"
              name="notifyRemoved"
              displayEmpty
              fullWidth
              IconComponent={() => (
                <img
                  src={DownBlueIcon}
                  alt="Arrow"
                  style={{ marginRight: '17px', cursor: 'pointer' }}
                />
              )}
            >
              <MenuItem value="NoNotification">
                No Notification for shift removal
              </MenuItem>
              <MenuItem value="After24Hours">After 7 Days</MenuItem>
              <MenuItem value="After48Hours">After 3 Days</MenuItem>
              <MenuItem value="After1Week">After 1 Day</MenuItem>
              <MenuItem value="None">None</MenuItem>
            </Select>
            <p
              className="edit-location-form__info mt-2"
              style={{ fontSize: '0.7rem', color: '#6c757d' }}
            >
              Notify team members when they are removed from a published shift.
            </p>
          </div>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
          <div
            className="form-group"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <label
                htmlFor="openShiftRequests"
                className="form-label edit-location-form__label"
              >
                Open Shift Requests
              </label>
              <p
                className="edit-location-form__info"
                style={{ fontSize: '0.7rem', color: '#6c757d', margin: '0' }}
              >
                Allow team members to request or claim open shifts, even when
                unavailable.
              </p>
            </div>
            <SwitchConcent
              checked={true}
            //   onChange={handleToggleChange}
            />
          </div>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
          <div className="form-group">
            <label
              htmlFor="turnUnconfirmed"
              className="form-label edit-location-form__label"
            >
              Turn unconfirmed published shifts to open shifts
            </label>

            <Select
              defaultValue="NoNotification"
              size="small"
              color="info"
              name="turnUnconfirmed"
              displayEmpty
              fullWidth
              IconComponent={() => (
                <img
                  src={DownBlueIcon}
                  alt="Arrow"
                  style={{ marginRight: '17px', cursor: 'pointer' }}
                />
              )}
            >
              <MenuItem value="NoNotification">
                No Notification for shift removal
              </MenuItem>
              <MenuItem value="Never">Never</MenuItem>
              <MenuItem value="After24Hours">After 7 Days</MenuItem>
              <MenuItem value="After48Hours">After 3 Days</MenuItem>
              <MenuItem value="After1Week">After 1 Day</MenuItem>
              <MenuItem value="None">None</MenuItem>
            </Select>
            <p
              className="edit-location-form__info mt-2"
              style={{ fontSize: '0.7rem', color: '#6c757d' }}
            >
              After this timeframe, unconfirmed published shifts will become
              open shifts.
            </p>
          </div>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
          <div className="form-group">
            <label
              htmlFor="schedulingSuggestion"
              className="form-label edit-location-form__label"
            >
              Scheduling suggestion order
              <Tooltip
                title="“Best Fit” balances hours across the team while accounting for availability and cost."
                arrow
              >
                <span
                  style={{
                    margin: '0px 0px 5px 5px',
                    display: 'inline-block',
                    verticalAlign: 'middle',
                  }}
                >
                  <img
                    src={IconTooltip || '/placeholder.svg'}
                    alt="info-button"
                    style={{ width: '14px', height: '14px' }}
                  />
                </span>
              </Tooltip>
            </label>

            <Select
              defaultValue="BestFit"
              size="small"
              color="info"
              name="schedulingSuggestion"
              displayEmpty
              fullWidth
              IconComponent={() => (
                <img
                  src={DownBlueIcon}
                  alt="Arrow"
                  style={{ marginRight: '17px', cursor: 'pointer' }}
                />
              )}
            >
              <MenuItem value="BestFit">Best Fit</MenuItem>
              <MenuItem value="Never">Never</MenuItem>
              <MenuItem value="After24Hours">After 7 Days</MenuItem>
              <MenuItem value="After48Hours">After 3 Days</MenuItem>
              <MenuItem value="After1Week">After 1 Day</MenuItem>
            </Select>
            <p
              className="edit-location-form__info mt-2"
              style={{ fontSize: '0.7rem', color: '#6c757d' }}
            >
              Choose how suggested team members are displayed. Best fit spreads
              scheduled hours evenly amongst the team while minimising costs.
            </p>
          </div>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
          <div
            className="form-group"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <label
                htmlFor="displayLocation"
                className="form-label edit-location-form__label"
              >
                Display location and area name when publishing shifts via SMS
              </label>
              <p
                className="edit-location-form__info"
                style={{ fontSize: '0.7rem', color: '#6c757d', margin: '0' }}
              >
                The location and area names will be displayed instead of their
                codes. This may result in additional SMS charges.
              </p>
            </div>
            <SwitchConcent
            //   checked={isSSOEnabled}
            //   onChange={handleToggleChange}
            />
          </div>
        </Grid>
      </Grid>
      <div className="flex items-center gap-3 mt-3">
        <button
          className="btn btn-primary btn-medium whitespace-nowrap"
        // onClick={button.onClick}
        >
          Save & Update
        </button>
      </div>
    </div>
  </div>
);
