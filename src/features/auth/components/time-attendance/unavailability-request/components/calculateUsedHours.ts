import dayjs, { Dayjs } from 'dayjs';
import duration from 'dayjs/plugin/duration';
dayjs.extend(duration);

import { DurationType } from './UnavailabilityRequestFormPanel';

interface LeaveCalculationInput {
  startDate: string; // 'YYYY-MM-DD'
  endDate: string; // 'YYYY-MM-DD'
  durationType: DurationType;
  partDayStart?: string; // 'YYYY-MM-DDTHH:mm'
  partDayEnd?: string; // 'YYYY-MM-DDTHH:mm'
  staffDailyHours?: number;
}

interface LeaveCalculationResult {
  hours: number;
  error?: string;
}

export const calculateUsedHours = ({
  startDate,
  endDate,
  durationType,
  partDayStart,
  partDayEnd,
  staffDailyHours = 8.0,
}: LeaveCalculationInput): LeaveCalculationResult => {
  const start = dayjs(startDate);
  const end = dayjs(endDate);

  if (!start.isValid() || !end.isValid()) {
    return { hours: 0, error: 'Invalid start or end date' };
  }

  if (durationType === 'full_day' || durationType === 'multiple_day') {
    const totalDays = dayjs(endDate).diff(dayjs(startDate), 'day') + 1;

    if (totalDays <= 0) {
      return { hours: 0, error: 'End date must be after start date' };
    }

    return { hours: totalDays * staffDailyHours };
  }

  if (durationType === 'part_day') {
    if (!partDayStart || !partDayEnd) {
      return { hours: 0, error: 'Start or end time missing' };
    }

    const startTime = dayjs(partDayStart);
    const endTime = dayjs(partDayEnd);

    if (!startTime.isValid() || !endTime.isValid()) {
      return { hours: 0, error: 'Invalid part day times' };
    }

    const diff = endTime.diff(startTime, 'minute');
    if (diff < 0) {
      return { hours: 0, error: 'End time is before start time' };
    }

    return { hours: parseFloat((diff / 60).toFixed(2)) };
  }

  return { hours: 0, error: 'Invalid duration type' };
};
