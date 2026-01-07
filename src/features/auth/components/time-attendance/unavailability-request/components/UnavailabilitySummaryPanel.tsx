import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Radio,
  RadioGroup,
  FormControlLabel,
  Link,
  Stack,
  radioClasses,
  Grid,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Tooltip } from '@mui/material';
import { FormFields } from './UnavailabilityRequestFormPanel';
import dayjs from 'dayjs';
import AttachmentIcon from '@/assets/AttachmentIcon.svg';
import { sortWeekdays } from '@/utils/format';

interface UnavailabilitySummaryProps {
  formData: FormFields;
  approvalStatus: string;
  onChangeApproval: (value: any) => void;
  requestHours: any;
}

const UnavailabilitySummaryPanel: React.FC<UnavailabilitySummaryProps> = ({
  formData,
  approvalStatus,
  onChangeApproval,
  requestHours,
}) => {
  const CustomRadio = styled((props) => <Radio {...props} />)(({ theme }) => ({
    padding: 4,
    color: '#fff',

    '&:hover': {
      backgroundColor: 'transparent',
    },
    [`&.${radioClasses.checked}`]: {
      color: '#01ADEF',

      boxShadow: '0 0 0 3px #fff inset',
    },
    '& .MuiSvgIcon-root': {
      width: 20,
      height: 20,
      borderRadius: '50%',
      boxShadow: '0 0 0 1px #01ADEF inset',
      // boxShadow: '0 0 0 2px #01ADEF inset',
    },
    '&.Mui-checked .MuiSvgIcon-root': {
      backgroundColor: '#fff',
      boxShadow: '0 0 0 1px #01ADEF inset',
    },
  }));
  const fullName =
    formData.selectedStaff?.firstName + ' ' + formData.selectedStaff?.lastName;

  const start = dayjs(formData.startDate);
  const end = dayjs(formData.endDate);

  const formattedStartDate = start.format('ddd, DD MMM YYYY');
  const formattedEndDate = end.format('ddd, DD MMM YYYY');

  const showEndDate = !end.isSame(start, 'day');

  const unavailabilityText = `${formattedStartDate}${showEndDate
    ? formData.isOngoing
      ? ''
      : formData.startDate !== formData.endDate
        ? ` - ${formattedEndDate}`
        : ''
    : ''
    }`;

  // let durationDisplay = '';
  // if (formData.durationType === 'full_day') {
  //   durationDisplay = '1 day';
  // } else if (formData.durationType === 'multiple_day') {
  //   const start = dayjs(formData.startDate);
  //   const end = dayjs(formData.endDate);
  //   const days = end.diff(start, 'day') + 1;
  //   durationDisplay = `${days} days`;
  // } else if (formData.durationType === 'part_day') {
  //   const start = dayjs(`1970-01-01T${formData.partDayStart}`);
  //   const end = dayjs(`1970-01-01T${formData.partDayEnd}`);
  //   const hours = end.diff(start, 'minute') / 60;
  //   durationDisplay = `${hours} hrs`;
  // }
  const startTime = dayjs(formData.partDayStart, 'HH:mm');
  const endTime = dayjs(formData.partDayEnd, 'HH:mm');

  const formattedTimeRange = `${startTime.format('h:mma')} - ${endTime.format('h:mma')}`;

  return (
    <Box
      sx={{
        backgroundColor: '#F0FAFD',
        borderRadius: 2,
      }}
    >
      <h5 className="inner-form-title mb-3">
        Unavailability request for {unavailabilityText}{' '}
      </h5>
      <div className="form-group">
        <div className="leave-summry-table">
          <table>
            <tbody>
              <SummaryItem label="Name" value={fullName} />

              <SummaryItem
                label="Date"
                value={`${unavailabilityText}  ${formData?.isOngoing ? '(Ongoing)' : ''}`}
              />
              <SummaryItem
                label="Time"
                value={
                  formData.durationType === 'part_day'
                    ? formattedTimeRange
                    : formData?.repeatType === 'weekly'
                      ? `${formData?.repeatDays?.length} days`
                      : 'All day'
                }
              />
              <SummaryItem
                label="Frequency"
                value={
                  formData?.repeatType === 'no_repeat'
                    ? 'Once off'
                    : formData?.repeatType === 'weekly'
                      ? 'Weekly'
                      : ''
                }
              />

              {formData?.repeatType === 'weekly' && (
                <SummaryItem
                  label="Repeats"
                  value={
                    formData?.repeatDays?.length === 7
                      ? 'Everyday'
                      : Array.isArray(formData?.repeatDays)
                        ? sortWeekdays(formData.repeatDays.join(', ')) ||
                        'No days selected'
                        : sortWeekdays(formData?.repeatDays || '') ||
                        'No days selected'
                  }
                />
              )}

              <SummaryItem label="Reason" value={formData.reason} />
              <SummaryItem
                label="Attachment"
                value={renderUploadedFiles(formData?.uploadedFiles || [])}
              />

              {/* <SummaryItem label="Paid Hours" value={`${requestHours.hours} hrs`} /> */}
            </tbody>
          </table>
        </div>
      </div>

      <div className="form-group">
        <RadioGroup
          value={approvalStatus}
          onChange={(e: any) => onChangeApproval(e.target.value)}
        >
          <FormControlLabel
            sx={{ marginBottom: '8px' }}
            value="approved"
            control={<CustomRadio />}
            label={
              <Typography
                sx={{
                  color: '#222222',
                  fontFamily: 'DM Sans',
                  fontSize: '16px',
                  lineHeight: '16px',
                  fontWeight: 400,
                  marginLeft: '4px',
                }}
              >
                Create this request as Approved
              </Typography>
            }
          />

          <FormControlLabel
            sx={{ marginBottom: '8px' }}
            value="pending"
            control={<CustomRadio />}
            label={
              <Typography
                sx={{
                  color: '#222222',
                  fontFamily: 'DM Sans',
                  fontSize: '16px',
                  lineHeight: '16px',
                  fontWeight: 400,
                  marginLeft: '4px',
                }}
              >
                Create this request as Pending
              </Typography>
            }
          />
        </RadioGroup>
      </div>
    </Box>
  );
};

export default UnavailabilitySummaryPanel;

const renderUploadedFiles = (files: { name: string }[]) => {
  if (!files?.length) return 'No files uploaded';

  return (
    <Stack
      direction="column"
      spacing={1}
      flexWrap="wrap"
      sx={{ mb: 1, alignItems: 'flex-start', margin: '0px' }}
    >
      {files.map((file, idx) => (
        <Tooltip key={file.name + idx} title={file.name}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              px: 1.5,
              py: 0.5,
              backgroundColor: '#E6F7FD',
              border: '1px solid #01ADEF',
              color: '#222',
              borderRadius: '999px',
              fontSize: '0.85rem',
              maxWidth: '220px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              cursor: 'default',
              mb: 1,
              lineHeight: 1.2, // Adjust line height for consistent vertical space
            }}
          >
            <img
              src={AttachmentIcon}
              alt="attachment"
              style={{
                width: 14,
                height: 14,
                flexShrink: 0,
                display: 'block', // Prevent image baseline shift
                marginRight: 4,
              }}
            />
            <Box
              component="span"
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                paddingRight: '4px',
                display: 'inline-block',
                lineHeight: 1.2, // matches the container
              }}
            >
              {file.name}
            </Box>
          </Box>
        </Tooltip>
      ))}
    </Stack>
  );
};

const SummaryItem = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => {
  const isString = typeof value === 'string';
  const maxChars = 50;

  const shouldTruncate = isString && (value as string).length > maxChars;
  const truncatedText =
    isString && shouldTruncate
      ? (value as string).slice(0, maxChars).trimEnd() + '...'
      : value;

  return (
    <>
      <tr>
        <th>{label}:</th>
        <td data-title={`${label}:`}>
          {isString && shouldTruncate ? (
            <Tooltip title={value}>
              <span style={{ cursor: 'pointer' }}>{truncatedText}</span>
            </Tooltip>
          ) : (
            <span>{truncatedText}</span>
          )}
        </td>
      </tr>
      {/* <Box
        sx={{
          width: '170px',
          fontWeight: 500,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          marginRight: '8px',
          verticalAlign: 'top',
        }}
      >
        {label}:
      </Box>

      <Box
        sx={{
          flex: 1,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textTransform: 'capitalize',
        }}
      >

      </Box> */}
    </>
  );
};
