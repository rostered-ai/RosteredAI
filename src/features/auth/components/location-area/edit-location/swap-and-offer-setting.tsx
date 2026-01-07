import { Grid2 as Grid, MenuItem, Select, Tooltip } from '@mui/material';

import DownBlueIcon from '@/assets/DownBlueIcons.svg';
import IconTooltip from '@/assets/IconTooltip.svg';
import SwitchConcent from '@/components/ui/switch/switch';

export const SwapAndOfferSettingsForm = () => (
  <div>
    <div className="inner-form-section">
      <Grid container spacing={1}>
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
          <div className="form-group mt-3">
            <label
              htmlFor="lockChanges"
              className="form-label edit-location-form__label"
            >
              Co-worker schedule visibility
              <Tooltip
                title=" Allow team members to view each other's schedules to facilitate shift swaps."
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
              <MenuItem value="After24Hours">Only in same team</MenuItem>
              <MenuItem value="After48Hours">Always</MenuItem>
            </Select>
            <p
              className="edit-location-form__info mt-2"
              style={{ fontSize: '0.7rem', color: '#6c757d' }}
            >
              If team members can view each other's schedule, you can enable
              shift swaps between team members.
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
                Swap shifts{' '}
                <Tooltip
                  title="Enable team members to swap shifts if they meet role/training requirements."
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
                      style={{ width: '16px', height: '16px' }}
                    />
                  </span>
                </Tooltip>
              </label>
              <p
                className="edit-location-form__info mt-2"
                style={{ fontSize: '0.7rem', color: '#6c757d', margin: '0' }}
              >
                Team members can swap shifts with each other if they both have
                the appropriate training.
              </p>
            </div>
            <SwitchConcent
              checked={true}
            />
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
                Manager approval for shift swaps{' '}
                <Tooltip
                  title="When enabled, shift swaps must be approved by a manager before they are finalised."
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
                      style={{ width: '16px', height: '16px' }}
                    />
                  </span>
                </Tooltip>
              </label>
              <p
                className="edit-location-form__info "
                style={{ fontSize: '0.7rem', color: '#6c757d', margin: '0' }}
              >
                Option for managers to approve shift swaps.
              </p>
            </div>
            <SwitchConcent
              checked={true}
            />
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
                Offer shifts{' '}
                <Tooltip
                  title="Enable staff to offer their shifts to qualified and available co-workers. Managers will be notified once a shift is accepted."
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
                      style={{ width: '16px', height: '16px' }}
                    />
                  </span>
                </Tooltip>
              </label>
              <p
                className="edit-location-form__info mt-2"
                style={{ fontSize: '0.7rem', color: '#6c757d', margin: '0' }}
              >
                Team members can offer their shift to co-workers that are
                qualified and available. Manager approval is not required but
                will be notified when the shift has been accepted.
              </p>
            </div>
            <SwitchConcent
              checked={true}
            />
          </div>
        </Grid>
      </Grid>
      <div className="flex items-center gap-3 mt-3">
        <button
          className="btn btn-primary btn-medium whitespace-nowrap"
        >
          Save & Update
        </button>
      </div>
    </div>
  </div>
);
