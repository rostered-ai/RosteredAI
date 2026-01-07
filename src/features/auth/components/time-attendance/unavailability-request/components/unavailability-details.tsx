import { Grid2 as Grid } from '@mui/material';
import React, { useEffect, useState } from 'react';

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
} from '../utils/unavailability-request-columns';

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

                {Array.isArray(data?.files) && data?.files.length > 0 &&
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
      {/* <Grid
        sx={{
          marginX: '20px',
          marginY: '16px',
          padding: '14px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #F3F3F3',
          borderRadius: '18px',
        }}
        container
        spacing={2}
      >
        <Grid size={{ xs: 12, sm: 6, md: 4.5, lg: 4.5, xl: 4.5 }}>
          <div className="flex items-center gap-2 text-base font-normal text-[#222222]">
            <img className="size-5" src={UnavailableDateIcon} alt="" />{' '}
            Unavailability Date
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 7, md: 7, lg: 7, xl: 7 }}>
          <p className="text-base font-medium text-[#050505]">
            {formatLeaveDates(data?.startDate, data?.endDate)}
          </p>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4.5, lg: 4.5, xl: 4.5 }}>
          <div className="flex items-center gap-2 text-base font-normal text-[#222222]">
            <img className="size-5" src={UnavailableTimeIcon} alt="" />{' '}
            Unavailability Time
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 7, md: 7, lg: 7, xl: 7 }}>
          <p className="text-base font-medium text-[#050505]">
            {data?.startTime
              ? convertTo12Hour(data?.startTime, data.endTime)
              : ' All Day'}
          </p>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4.5, lg: 4.5, xl: 4.5 }}>
          <div className="flex items-center gap-2 text-base font-normal text-[#222222]">
            <img className="size-5" src={FrequencyIcon} alt="" /> Frequency
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 7, md: 7, lg: 7, xl: 7 }}>
          <p className="text-base font-medium text-[#050505]">
            {data?.isRepeatsWeekly ? 'Weekly' : 'Day'}
          </p>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4.5, lg: 4.5, xl: 4.5 }}>
          <div className="flex items-center gap-2 text-base font-normal text-[#222222]">
            <img className="size-5" src={RepeatsIcon} alt="" /> Repeats
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 7, md: 7, lg: 7, xl: 7 }}>
          <p className="text-base font-medium text-[#050505]">
            {data?.repeatDays || 'Once off'}
          </p>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4.5, lg: 4.5, xl: 4.5 }}>
          <div className="flex items-center gap-2 text-base font-normal text-[#222222]">
            <img className="size-5" src={ReasonIcon} alt="" /> Reason &
            Attachment (2)
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 7, md: 7, lg: 7, xl: 7 }}>
          <div className="flex flex-col">
            {' '}
            <p className="text-base font-medium text-[#050505]">
              {data?.reason || 'No reason provided'}
            </p>
            {data?.attachmentPath && (
              <a
                href={data.attachmentPath}
                target="_blank"
                className="mt-2 flex w-fit items-center gap-2 rounded-xl bg-lightBlue px-2 py-1"
                rel="noreferrer"
              >
                <img src={AttachedIcon} alt="" />
                <div className="flex flex-col">
                  <p className="text-base text-black">Appoint Ticket</p>
                  <div className="flex items-center gap-2 text-sm text-gray-500   ">
                    {' '}
                    <p>12kb</p>{' '}
                    <span className="text-primaryBlue">Preview</span>
                  </div>
                </div>
              </a>
            )}
          </div>
        </Grid>
      </Grid> */}
    </div>
  );
};

export default UnavailabilityDetails;
