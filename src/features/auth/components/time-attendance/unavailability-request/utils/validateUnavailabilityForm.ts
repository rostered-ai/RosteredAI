import dayjs, { Dayjs } from 'dayjs';
import { DurationType } from '../components/UnavailabilityRequestFormPanel';

export const validateUnavailabilityField = (
  field: string,
  value: any,
  data: any,
): string | undefined => {
  switch (field) {
    case 'tblStaffId':
      return !value ? 'Please select a staff member' : undefined;
    case 'startDate':
      if (!value) return 'Please select a start date';
      return undefined;
    case 'endDate':
      if (data?.repeatType === 'weekly' && data?.isOngoing) {
        return undefined;
      }

      if (data?.startDate && value && data.durationType) {
        const start = new Date(data.startDate);
        const end = new Date(value);

        if (end < start) {
          return 'Please ensure end date must be after start date.';
        }

        const endDay = dayjs(value).format('ddd');
        if (
          data.repeatType === 'weekly' &&
          data.durationType === 'full_day' &&
          Array.isArray(data.repeatDays) &&
          data.repeatDays.length > 0
        ) {
          if (!data.repeatDays.includes(endDay)) {
            return `To save your repeating unavailability, the end date must have at least one repetition of selected days (${data.repeatDays.join(', ')}). Please update your end date.`;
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
        data.repeatType === 'weekly'
      ) {
        if (!data.repeatDays || data.repeatDays.length === 0) {
          return 'Please select at least one day for repeating unavailability';
        }
        // Only validate if startDate and endDate are present
        if (data.startDate && data.endDate) {
          let current = dayjs(data.startDate);
          const endDate = dayjs(data.endDate);
          const daysInRange = new Set<string>();
          while (current.isSameOrBefore(endDate, 'day')) {
            daysInRange.add(current.format('ddd'));
            current = current.add(1, 'day');
          }
          // Check for any repeatDay not in daysInRange
          const extraDays = data.repeatDays.filter((d: string) => !daysInRange.has(d));
          if (extraDays.length > 0) {
            return `Looks like your selected days (${extraDays.join(', ')}) fall outside the chosen date range. Please update either the days or the date range to proceed.`;
          }
          // Check for any date in range not in repeatDays
          for (const day of daysInRange) {
            if (!data.repeatDays.includes(day)) {
              return `Date with day ${day} is not allowed. Only selected repeat days are valid in the range.`;
            }
          }
        }
      }
      return undefined;

    case 'reason':
      if (!(value ?? '').trim())
        return 'Please provide a reason for your leave request';
      if (value.length > 1000)
        return 'Please keep your reason under 200 characters';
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
