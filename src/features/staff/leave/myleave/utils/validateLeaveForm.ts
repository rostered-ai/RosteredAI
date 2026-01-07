import dayjs, { Dayjs } from 'dayjs';
import { DurationType, FormFields } from '../components/leave-request-form';
import { DateEntry } from '../components/review-hours-table';
import { FieldLimits } from '@/constants/fieldLimits';

export const validateLeaveField = (
  field: string,
  value: any,
  data: any,
): string | undefined => {
  switch (field) {
    case 'startDate':
      // return !value ? 'Please select a start date for your leave' : undefined;
      if (data?.endDate && value && data.durationType == 'multiple_day') {
        const start = new Date(data.endDate);
        const end = new Date(value);

        const maxEnd = new Date(start);
        maxEnd.setFullYear(maxEnd.getFullYear() + 2);

        // if (end > maxEnd) {
        //   return 'Leave duration cannot exceed 2 years';
        // }
      }
      return undefined;
    case 'endDate':
      if (data?.startDate && value && data.durationType == 'multiple_day') {
        const start = new Date(data.startDate);
        const end = new Date(value);

        if (end <= start) {
          return 'Please ensure finish date must be after start date.';
        }

        const maxEnd = new Date(start);
        maxEnd.setFullYear(maxEnd.getFullYear() + 2);

        // if (end > maxEnd) {
        //   return 'Leave duration cannot exceed 2 years';
        // }
      }
      return undefined;

    case 'durationType':
    case 'partDayStart':
    case 'partDayEnd':
      if (data.durationType === 'part_day') {
        const start = dayjs(`1970-01-01T${data.partDayStart}`);
        const end = dayjs(`1970-01-01T${data.partDayEnd}`);
        const diff = end.diff(start, 'minute');

        if (!start.isValid() || !end.isValid()) {
          return 'Please enter a valid start and end time';
        }

        if (diff == 0) {
          return 'Start time and end time cannot be the same.';
        }

        if (diff <= 0) {
          return 'Please ensure the start time is earlier than the end time.';
        }

        if (diff < 30) {
          return 'Please ensure the end time is at least 30 minutes after the start time';
        }
      }
      return undefined;

    case 'leaveType':
      return !value ? 'Please select a leave type.' : undefined;
    case 'reason':
      if (!(value ?? '').trim())
        return 'Please provide a reason for your leave.';
      if (value.length > FieldLimits.reasonForDeclining)
        return `Please keep your reason under ${FieldLimits.reasonForDeclining} characters`;
      return undefined;
    default:
      return undefined;
  }
};

export const validateAllLeaveFields = (data: any): Record<string, string> => {
  const errors: Record<string, string> = {};
  for (const key in data) {
    const error = validateLeaveField(key, data[key], data);
    if (error) errors[key] = error;
  }
  return errors;
};

// Helper: Convert to string safely
export const getDateString = (date: string | Dayjs | null): string => {
  return dayjs(date).isValid() ? dayjs(date).format('YYYY-MM-DD') : '';
};

// Ensure durationType is a valid enum string
export const mapLeaveTypeToDuration = (leaveType: string): DurationType => {
  const validTypes: DurationType[] = ['full_day', 'part_day', 'multiple_day'];
  return validTypes.includes(leaveType as DurationType)
    ? (leaveType as DurationType)
    : 'full_day';
};

export const getDurationDisplay = (formData: FormFields): string => {
  const { durationType, startDate, endDate, partDayStart, partDayEnd } =
    formData;

  if (durationType === 'full_day') {
    return '1 day';
  }

  if (durationType === 'multiple_day' && startDate && endDate) {
    const start = dayjs(startDate);
    const end = dayjs(endDate);
    const days = end.diff(start, 'day') + 1;
    return `${days} days`;
  }

  if (
    durationType === 'part_day' &&
    partDayStart &&
    partDayEnd &&
    partDayStart !== '' &&
    partDayEnd !== ''
  ) {
    const startTime = dayjs(formData.partDayStart, 'HH:mm');
    const endTime = dayjs(formData.partDayEnd, 'HH:mm');

    const formattedTimeRange = `${startTime.format('h:mma')} - ${endTime.format('h:mma')}`;

    return `${formattedTimeRange}`;
  }

  return '';
};

export const getDurationText = (formData: FormFields): string => {
  const { durationType } = formData;

  if (durationType === 'full_day') {
    return 'full';
  }

  if (durationType === 'multiple_day') {
    return 'multiple';
  }

  if (durationType === 'part_day') {
    return `part`;
  }

  return '';
};

export const normalizeToFullTime = (
  timeStr: string | null | undefined,
): string | null => {
  if (!timeStr) return null;

  const [hours, minutes] = timeStr.split(':');
  return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}:00`;
};

export const convertToShortTime = (
  timeStr: string | null | undefined,
): string => {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':');
  return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`;
};

/**
 * Calculates the total hours from a list of date entries.
 * Supports 'hours' input type and 'time' (start-end).
 */
export function calculateTotalHours(dateEntries: DateEntry[]): number {
  const total = dateEntries.reduce((sum, entry) => {
    if (entry.inputType === 'hours' && typeof entry.hours === 'number') {
      return sum + entry.hours;
    }

    if (entry.inputType === 'time' && entry.startTime && entry.endTime) {
      const start = dayjs(entry.startTime, 'HH:mm');
      const end = dayjs(entry.endTime, 'HH:mm');
      const diff = end.diff(start, 'minute') / 60;
      return sum + (diff > 0 ? diff : 0);
    }

    return sum;
  }, 0);

  return Number(total.toFixed(2));
}
