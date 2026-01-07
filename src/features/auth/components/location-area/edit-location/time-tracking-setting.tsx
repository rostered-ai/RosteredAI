import {
  Grid2 as Grid,
  MenuItem,
  Select,
  Slider,
  Tooltip,
} from '@mui/material';
import { CircleF, GoogleMap, MarkerF } from '@react-google-maps/api';
import { useState, useCallback, useMemo, useRef } from 'react';

import DownBlueIcon from '@/assets/DownBlueIcons.svg';
import IconTooltip from '@/assets/IconTooltip.svg';
import MapMarkerIcon from '@/assets/MapMarkerIcon.svg';
import SwitchConcent from '@/components/ui/switch/switch';

export const TimeTrackingSettings = () => {
  const mapCenter = useMemo(
    () => ({
      lat: -33.8688, // Default to Sydney
      lng: 151.2093,
    }),
    [],
  );

  const containerStyle = useMemo(
    () => ({
      width: '100%',
      height: '300px',
      borderRadius: '8px',
    }),
    [],
  );

  const minRadius = 50;
  const maxRadius = 700;
  const maxZoom = 18;
  const minZoom = 14;

  const [radius, setRadius] = useState(200);
  const [isSSOEnabled, setIsSSOEnabled] = useState(false);
  const handleToggleChange = () => {
    setIsSSOEnabled((prev) => !prev);
  };
  const zoom = useMemo(() => {
    const normalizedRadius = (radius - minRadius) / (maxRadius - minRadius);
    return maxZoom - normalizedRadius * (maxZoom - minZoom);
  }, [radius]);

  const markerIcon = useMemo(
    () => ({
      url: MapMarkerIcon,
      scaledSize: window.google?.maps?.Size
        ? new window.google.maps.Size(24, 24)
        : null,
    }),
    [],
  );

  const mapOptions = useMemo(
    () => ({
      streetViewControl: false,
      mapTypeControl: false,
      fullscreenControl: false,
      zoomControl: false,
    }),
    [],
  );

  const circleOptions = useMemo(
    () => ({
      fillColor: '#01ADEF',
      fillOpacity: 0.15,
      strokeColor: '#01ADEF',
      strokeOpacity: 0.8,
      strokeWeight: 2,
    }),
    [],
  );

  const sliderSx = useMemo(
    () => ({
      width: '100%',
      color: '#01ADEF',
      '& .MuiSlider-thumb': {
        backgroundColor: '#01ADEF',
        width: '24px',
        height: '24px',
      },
      '& .MuiSlider-track': {
        backgroundColor: '#01ADEF',
        height: '8px',
      },
      '& .MuiSlider-rail': {
        height: '8px',
        backgroundColor: '#E6F7FD',
      },
    }),
    [],
  );

  const handleRadiusChange = useCallback((event: any, newValue: any) => {
    setRadius(newValue);
  }, []);

  const mapRef = useRef(null);
  const onMapLoad = useCallback((map: any) => {
    mapRef.current = map;
  }, []);

  return (
    <div>
      <div className="inner-form-section">
        <Grid container spacing={2}>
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
                <label htmlFor="openShiftRequests" className="form-label">
                  Enable Web Clock-in/out
                </label>
              </div>
              <SwitchConcent />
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
                <label htmlFor="openShiftRequests" className="form-label">
                  Enable Mobile App Clock-in/out
                  <Tooltip
                    title="Allow team members to use the mobile app for clocking in and out."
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
              </div>
              <SwitchConcent />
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
                <label htmlFor="displayLocation" className="form-label">
                  Capture GPS on Mobile Clock-in/out
                </label>
                <p
                  style={{
                    fontSize: '0.7rem',
                    color: '#6c757d',
                    margin: '0',
                  }}
                >
                  Record GPS coordinates when staff clock in or out via mobile.
                  Distance from scheduled location will appear in timesheets.
                </p>
              </div>
              <SwitchConcent />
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
                <label htmlFor="displayLocation" className="form-label">
                  Restrict Clock-ins to Geo-fence
                </label>
                <p
                  style={{ fontSize: '0.7rem', color: '#6c757d', margin: '0' }}
                >
                  Prevent clock-ins from outside a defined distance using GPS
                  location.
                </p>
              </div>
              <SwitchConcent
                checked={isSSOEnabled}
                onChange={handleToggleChange}
              />
            </div>
            {isSSOEnabled && (
              <div className="flex flex-col">
                <div className="mb-2 text-sm ">Set Geo-fence</div>
                <div
                  style={{ fontSize: '0.7rem', color: '#6c757d' }}
                  className="mb-4"
                >
                  61-63 Wellington St, St Kilda VIC 3182, Australia, VIC,
                  Australia
                </div>
                <GoogleMap
                  mapContainerStyle={containerStyle}
                  center={mapCenter}
                  zoom={zoom}
                  options={mapOptions}
                  onLoad={onMapLoad}
                >
                  <MarkerF position={mapCenter} icon={markerIcon} />
                  <CircleF
                    center={mapCenter}
                    radius={radius}
                    options={circleOptions}
                  />
                </GoogleMap>
                <div className="mt-2 flex flex-col  ">
                  <Slider
                    value={radius}
                    onChange={handleRadiusChange}
                    min={minRadius}
                    max={maxRadius}
                    step={50}
                    valueLabelDisplay="off"
                    sx={sliderSx}
                  />
                  <div className="text-dm flex items-center justify-between text-xs font-normal">
                    <span>100M</span>
                    <span>1000M</span>
                  </div>
                </div>
              </div>
            )}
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
                <label htmlFor="displayLocation" className="form-label">
                  Enable SMS Clock-in/out
                </label>
                <p
                  style={{
                    fontSize: '0.7rem',
                    color: '#6c757d',
                    margin: '0',
                  }}
                >
                  Staff can clock in/out by replying to SMS with commands like
                  "start shift", "end shift", or "break shift".
                </p>
              </div>
              <SwitchConcent />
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
                <label htmlFor="displayLocation" className="form-label">
                  Require Kiosk Photo Verification
                </label>
                <p
                  style={{
                    fontSize: '0.7rem',
                    color: '#6c757d',
                    margin: '0',
                  }}
                >
                  Team members must take a photo at the Kiosk when starting or
                  ending a shift.
                </p>
              </div>
              <SwitchConcent
              />
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7, xl: 7 }}>
            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label htmlFor="lockChanges" className="form-label">
                Minimum timesheet length (minutes)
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
                <MenuItem value="Never">15</MenuItem>
                <MenuItem value="After24Hours">20</MenuItem>
                <MenuItem value="After48Hours">25</MenuItem>
                <MenuItem value="After1Week">30</MenuItem>
              </Select>
            </div>
            <label htmlFor="lockChanges" className="form-label">
              <p style={{ fontSize: '0.7rem', color: '#6c757d' }}>
                Timesheets shorter than the specified duration will not be
                recorded.
              </p>
            </label>
          </Grid>{' '}
        </Grid>
      </div>
    </div>
  );
};
