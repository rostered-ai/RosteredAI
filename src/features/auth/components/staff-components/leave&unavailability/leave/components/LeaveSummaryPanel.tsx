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
  Tooltip,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import dayjs from 'dayjs';
import React from 'react';

import AttachmentIcon from '@/assets/AttachmentIcon.svg';



import { FormFields } from './LeaveRequestFormPanel';
import { calculateTotalHours, getDurationDisplay } from '@/features/auth/components/time-attendance/leave-request/utils/validateLeaveForm';

interface LeaveSummaryProps {
  formData: FormFields;
  approvalStatus: string;
  onChangeApproval: (value: any) => void;
  requestHours: any;
}

export const CustomRadio = styled((props) => <Radio {...props} />)(
  ({ theme }) => ({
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
  }),
);
const LeaveSummaryPanel: React.FC<LeaveSummaryProps> = ({
  formData,
  approvalStatus,
  onChangeApproval,
  requestHours,
}) => {
  const fullName =
    formData.selectedStaff?.firstName + ' ' + formData.selectedStaff?.lastName;

  const formattedStartDate = dayjs(formData.startDate).format(
    'ddd, DD MMM YYYY',
  );
  const formattedEndDate = dayjs(formData.endDate).format('ddd, DD MMM YYYY');

  const displayDate =
    formData.startDate !== formData.endDate &&
    formData.durationType === 'multiple_day'
      ? `${formattedStartDate} - ${formattedEndDate}`
      : formattedStartDate;

  const durationDisplay = getDurationDisplay(formData);

  const formattedHours = calculateTotalHours(formData.leaveReviewData || []);

  return (
    <>
      <h5 className="inner-form-title"> Leave request summary</h5>
      <div className="form-group">
        <div className="leave-summry-table">
          <table>
            <tbody>
              <SummaryItem label="Staff member" value={fullName} />
              <SummaryItem label="Leave type" value={formData.leaveType} />
              <SummaryItem
                label="Projected balance"
                value={
                  <>
                    {formData.partDayStart} hrs{' '}
                    <Link href="#">Learn more about projected leave</Link>
                  </>
                }
              />
              <SummaryItem label="Start date" value={formattedStartDate} />
              {formData.durationType === 'part_day' && (
                <>
                  <SummaryItem
                    label="Start time"
                    value={dayjs(formData.partDayStart, 'HH:mm').format(
                      'HH:mm',
                    )}
                  />
                  <SummaryItem
                    label="End time"
                    value={dayjs(formData.partDayEnd, 'HH:mm').format('HH:mm')}
                  />
                </>
              )}
              {formData.durationType === 'multiple_day' && (
                <SummaryItem label="End date" value={formattedEndDate} />
              )}
              <SummaryItem label="Reason for leave" value={formData.reason} />
              <SummaryItem
                label="Attachment"
                value={renderUploadedFiles(formData?.uploadedFiles || [])}
              />
              <SummaryItem label="Duration" value={durationDisplay} />
              <SummaryItem label="Paid Hours" value={`${formattedHours} hrs`} />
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
    </>
  );
};

export default LeaveSummaryPanel;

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
            <p>{truncatedText}</p>
          )}
        </td>
      </tr>
    </>
  );
};
