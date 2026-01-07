import React from 'react';

import AttachedIcon from '@/assets/unavailability-request-icons/attachedIcon.svg';
import FrequencyIcon from '@/assets/unavailability-request-icons/frequencyIcon.svg';
import ReasonIcon from '@/assets/unavailability-request-icons/reasonIcon.svg';
import RepeatsIcon from '@/assets/unavailability-request-icons/repeatsIcon.svg';
import UnavailableDateIcon from '@/assets/unavailability-request-icons/unavailableDateIcon.svg';
import UnavailableTimeIcon from '@/assets/unavailability-request-icons/unavailableTime.svg';
import { StaffUnavailability } from '@/types/unavailability-request-types';
import {
  convertTo12Hour,
  formatLeaveDates,
} from '@/features/auth/components/time-attendance/unavailability-request/utils/unavailability-request-columns';

const UnavailabilityDetails: React.FC<{ data: StaffUnavailability }> = ({
  data,
}) => {
  // Order repeatDays correctly
  const dayOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const orderedRepeatDays = data?.repeatDays
    ? data.repeatDays
        .split(',')
        .map((day) => day.trim())
        .sort((a, b) => dayOrder.indexOf(a) - dayOrder.indexOf(b))
        .join(', ')
    : 'Once off';

  let displayText: string | null = null;

  if (!data.isFullDay && data.startTime && data.endTime) {
    displayText = convertTo12Hour(data.startTime, data.endTime);
  } else if (data?.isRepeatsWeekly) {
    displayText = `${data?.repeatDays?.split(',').length} days`;
  } else {
    displayText = 'All day';
  }
  return (
    <div className="unavailability-details-tab">
      <h5 className="unavailability-details-tab-title">
        Unavailability Details
      </h5>
      <div className="unavailability-details-table">
        <table>
          <tbody>
            <tr>
              <th>
                <div className="unavailability-details-icon-title">
                  <img src={UnavailableDateIcon} alt="" />
                  <span>Unavailability Date</span>
                </div>
              </th>
              <td>
                {formatLeaveDates(data?.startDate, data?.endDate)}{' '}
                {data.isOngoing ? '(Ongoing)' : ''}
              </td>
            </tr>
            <tr>
              <th>
                <div className="unavailability-details-icon-title">
                  <img src={UnavailableTimeIcon} alt="" />
                  <span>Unavailability Time</span>
                </div>
              </th>
              <td>{displayText}</td>
            </tr>
            <tr>
              <th>
                <div className="unavailability-details-icon-title">
                  <img src={FrequencyIcon} alt="" />
                  <span>Frequency</span>
                </div>
              </th>
              <td>{data?.isRepeatsWeekly ? 'Weekly' : '-'}</td>
            </tr>
            <tr>
              <th>
                <div className="unavailability-details-icon-title">
                  <img src={RepeatsIcon} alt="" />
                  <span>Repeats</span>
                </div>
              </th>
              <td>{data.isRepeatsWeekly ? orderedRepeatDays : 'Once off'}</td>
            </tr>
            <tr>
              <th>
                <div className="unavailability-details-icon-title">
                  <img src={ReasonIcon} alt="" />
                  <span>
                    Reason{' '}
                    {data?.files?.length > 0 ? `& Attachment (2)` : '(1)'}{' '}
                  </span>
                </div>
              </th>
              <td className="max-w-xs">
                <p className="truncate">
                  {data?.reason || 'No reason provided'}
                </p>

                {Array.isArray(data?.files) &&
                  data?.files.length > 0 &&
                  data?.files?.map((item) => (
                    <a
                      key={item.id}
                      href={item.blobUrl}
                      target="_blank"
                      className="download-file"
                      rel="noreferrer"
                    >
                      <img
                        src={AttachedIcon}
                        alt=""
                        className="download-file-icon"
                      />
                      <span className="download-file-content">
                        <span className="download-file-title">
                          {item.fileName}
                        </span>
                        <span className="download-file-size-preview">
                          <span className="download-file-size">
                            {item.fileSize || 'Loading...'}
                          </span>
                          <span className="download-file-preview">Preview</span>
                        </span>
                      </span>
                    </a>
                  ))}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UnavailabilityDetails;
