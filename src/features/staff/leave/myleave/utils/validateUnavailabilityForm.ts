import dayjs, { Dayjs } from 'dayjs';
import { DurationType } from '../components/unavailability-request-from';
import { FieldLimits } from '@/constants/fieldLimits';

export const validateUnavailabilityField = (
  field: string,
  value: any,
  data: any,
): string | undefined => {
  switch (field) {
    case 'startDate':
      return !value ? 'Please select a start date' : undefined;
    case 'endDate':
      if (data?.repeatType === 'weekly' && data?.isOngoing) {
        // No validation needed if ongoing weekly
        return undefined;
      }

      if (data?.startDate && value && data.durationType) {
        const start = new Date(data.startDate);
        const end = new Date(value);

        if (end < start) {
          return 'Please ensure end date must be after start date.';
        }

        // Weekly repeat, full day, same start/end, but start day not in repeatDays
        if (
          data.repeatType === 'weekly' &&
          data.durationType === 'full_day' &&
          data.startDate === value &&
          Array.isArray(data.repeatDays) &&
          data.repeatDays.length > 0
        ) {
          // Get day string from start date (e.g., 'Mon')
          const startDay = dayjs(data.startDate).format('ddd');
          if (!data.repeatDays.includes(startDay)) {
            return 'No matching day found for start date in selected repeat days.';
          }
        }

        const maxEnd = new Date(start);
        maxEnd.setFullYear(maxEnd.getFullYear() + 2);
      }

      return !value ? 'Please select an end date' : undefined;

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
          return 'Please ensure the start time is earlier than the end time';
        }

        if (diff < 30) {
          return 'Please ensure the end time is at least 30 minutes after the start time';
        }
      }
      return undefined;

    case 'repeatDays':
      if (
        data.repeatType === 'weekly' &&
        (!data.repeatDays || data.repeatDays.length === 0)
      ) {
        return 'Please select at least one day for repeating unavailability';
      }
      return undefined;

    case 'reason':
      if (!(value ?? '').trim())
        return 'Please provide a reason for your leave request';
      if (value.length > FieldLimits.reasonForDeclining)
        return `Please keep your reason under ${FieldLimits.reasonForDeclining} characters`;
      return undefined;
    default:
      return undefined;
  }
};

export const validateAllUnavailabilityFields = (
  data: any,
): Record<string, string> => {
  const errors: Record<string, string> = {};
  for (const key in data) {
    const error = validateUnavailabilityField(key, data[key], data);
    if (error) errors[key] = error;
  }
  return errors;
};

// Helper: Convert to string safely
export const getDateString = (date: string | Dayjs | null): string => {
  return dayjs(date).isValid() ? dayjs(date).format('YYYY-MM-DD') : '';
};

// Ensure durationType is a valid enum string
export const mapUnavailabilityTypeToDuration = (
  unavailabilityType: string,
): DurationType => {
  const validTypes: DurationType[] = ['full_day', 'part_day', 'multiple_day'];
  return validTypes.includes(unavailabilityType as DurationType)
    ? (unavailabilityType as DurationType)
    : 'full_day';
};
