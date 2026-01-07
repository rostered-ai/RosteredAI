const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

// Get start of day
const getStartOfDay = (date: Date): Date => {
  const newDate = new Date(date);
  newDate.setHours(23, 59, 59, 999);
  return newDate;
};

// Get end of day
const getEndOfDay = (date: Date): Date => {
  const newDate = new Date(date);
  newDate.setHours(23, 59, 59, 999);
  return newDate;
};

export const getDateRange = (
  option: string,
  customStartDate?: string,
  customEndDate?: string,
): { startDate: string; endDate: string } | null => {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const currentDate = today.getDate();

  switch (option) {
    case 'All':
      return null; // No date filter for "All"

    case 'Today': {
      const startOfToday = getStartOfDay(today);
      const endOfToday = getEndOfDay(today);
      return {
        startDate: formatDate(startOfToday),
        endDate: formatDate(endOfToday),
      };
    }

    case 'Recent': {
      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(currentDate - 7);

      return {
        startDate: formatDate(getStartOfDay(sevenDaysAgo)),
        endDate: formatDate(getEndOfDay(today)),
      };
    }

    case 'This Week': {
      const startOfWeek = new Date(today);
      const dayOfWeek = today.getDay();
      const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Monday as start of week
      startOfWeek.setDate(currentDate + diff);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);

      return {
        startDate: formatDate(getStartOfDay(startOfWeek)),
        endDate: formatDate(getEndOfDay(endOfWeek)),
      };
    }

    case 'This Month': {
      const startOfMonth = new Date(currentYear, currentMonth, 1);
      const endOfMonth = new Date(currentYear, currentMonth + 1, 0);
      return {
        startDate: formatDate(getStartOfDay(startOfMonth)),
        endDate: formatDate(getEndOfDay(endOfMonth)),
      };
    }

    case 'Last Month': {
      const startOfLastMonth = new Date(currentYear, currentMonth - 1, 1);
      const endOfLastMonth = new Date(currentYear, currentMonth, 0);

      return {
        startDate: formatDate(getStartOfDay(startOfLastMonth)),
        endDate: formatDate(getEndOfDay(endOfLastMonth)),
      };
    }

    case 'Next Month': {
      const startOfNextMonth = new Date(currentYear, currentMonth + 1, 1);
      const endOfNextMonth = new Date(currentYear, currentMonth + 2, 0);

      return {
        startDate: formatDate(getStartOfDay(startOfNextMonth)),
        endDate: formatDate(getEndOfDay(endOfNextMonth)),
      };
    }

    case 'Future': {
      const tomorrow = new Date(today);
      tomorrow.setDate(currentDate + 1);

      // Set end date to 1 year from now as a reasonable "future" limit
      const oneYearFromNow = new Date(today);
      oneYearFromNow.setFullYear(currentYear + 1);

      return {
        startDate: formatDate(getStartOfDay(tomorrow)),
        endDate: formatDate(getEndOfDay(oneYearFromNow)),
      };
    }

    // case 'Custom Date Range': {
    //     if (!customStartDate || !customEndDate) {
    //         throw new Error(
    //             'Custom date range requires both start and end dates',
    //         );
    //     }

    //     return {
    //         startDate: customStartDate,
    //         endDate: customEndDate,
    //     };
    // }

    default:
      return {
        startDate: '',
        endDate: '',
      };
  }
};

export const formatCustomDate = (timestamp?: string | null): string => {
  if (!timestamp) return '';

  try {
    // Ensure only microseconds (slice first 26 characters)
    const cleanTimestamp = timestamp.slice(0, 26);

    const date = new Date(cleanTimestamp);

    // Check for invalid date
    if (Number.isNaN(date.getTime())) {
      return '';
    }

    // Format using Intl.DateTimeFormat
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
};
