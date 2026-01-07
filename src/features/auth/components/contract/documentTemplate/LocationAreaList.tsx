import { Tooltip } from '@mui/material'; // ✅ Import Tooltip
import { getRelativeColor } from '@/utils/utility';
import React from 'react';

const MAX_WIDTH = 180;
const COLLAPSED_WIDTH = 60;
const MAX_CHARS = 7;
const defaultColor = '#E8EAF6';

const trimText = (text: string, max = MAX_CHARS) =>
  text.length > max ? text.slice(0, max) + '…' : text;

const getStyle = (
  bgColor: string,
  width: number = MAX_WIDTH,
): React.CSSProperties => {
  const fallbackColor = '#F4FCFF';
  const resolvedBgColor = bgColor || fallbackColor;

  const borderColor =
    getRelativeColor(resolvedBgColor) || getRelativeColor(fallbackColor);

  return {
    backgroundColor: resolvedBgColor,
    padding: '4px 8px',
    borderLeft: `3px solid ${borderColor ?? '#ccc'}`,
    fontSize: '14px',
    color: '#222',
    fontWeight: 500,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    width,
  };
};

const LocationAreaList = (data: any) => {
  let listData = [];
  if (data.locationArea.length > 0) {
    listData = data.locationArea
      .flatMap((loc: any) =>
        loc.areaList.map((area: any) => {
          const color = area?.areaColor ? area.areaColor : '';
          return `${loc.locationName} > ${area.areaName}_${color}`;
        }),
      )
      .join(',');
  }

  const rawList = String(listData || '')
    .split(',')
    .map((s: any) => s.trim());

  const parsedList = rawList
    .map((entry: any) => {
      const [locArea, rawColor] = entry.split('_');
      const [location, area] = locArea.split(' > ');
      const color = rawColor?.trim();
      const isValidHex = /^#[0-9a-f]{6}$/i.test(color ?? '');
      return {
        location: location?.trim() || '',
        area: area?.trim() || '',
        color: isValidHex ? color! : defaultColor,
      };
    })
    .filter((item: any) => item.location && item.area);

  const [showAll, setShowAll] = React.useState(false);
  const toggleShow = () => setShowAll((prev) => !prev);

  if (parsedList.length === 0) return '-';

  return (
    <div>
      {/* First full row */}
      <Tooltip
        title={`${parsedList[0].location} > ${parsedList[0].area}`}
        arrow
      >
        <div style={getStyle(parsedList[0].color)}>
          {`${parsedList[0].location} > ${parsedList[0].area}`}
        </div>
      </Tooltip>

      {/* Collapsed Mode */}
      {!showAll && parsedList.length > 1 && (
        <div
          style={{
            display: 'flex',
            gap: '8px',
            marginTop: '6px',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          {parsedList.slice(1, 4).map((item: any, idx: any) => (
            <Tooltip
              key={`list-${item.area}`}
              title={`${item.location} > ${item.area}`}
              arrow
            >
              <div style={getStyle(item.color, COLLAPSED_WIDTH)}>
                {`${item.location[0]} > ${item.area[0]}`}
              </div>
            </Tooltip>
          ))}

          {parsedList.length > 2 && (
            <button
              onClick={toggleShow}
              style={{
                color: '#01ADEF',
                cursor: 'pointer',
                fontSize: '13px',
                fontFamily: 'DM Sans',
                background: 'none',
                border: 'none',
                padding: 0,
                textDecoration: 'underline',
              }}
            >
              Show
            </button>
          )}
        </div>
      )}

      {/* Expanded Mode */}
      {showAll && (
        <div
          style={{
            marginTop: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {parsedList.slice(1).map((item: any) => (
            <Tooltip
              key={item.area}
              title={`${item.location} > ${item.area}`}
              arrow
            >
              <div style={getStyle(item.color)}>
                {`${trimText(item.location)} > ${trimText(item.area)}`}
              </div>
            </Tooltip>
          ))}

          <button
            onClick={toggleShow}
            style={{
              color: '#01ADEF',
              cursor: 'pointer',
              fontSize: '13px',
              fontFamily: 'DM Sans',
              marginTop: '4px',
            }}
          >
            Hide
          </button>
        </div>
      )}
    </div>
  );
};

export default LocationAreaList;
