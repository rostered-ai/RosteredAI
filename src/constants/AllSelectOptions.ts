export const weekDayOptions = [
  { label: 'Sunday', value: 'Sunday' },
  { label: 'Monday', value: 'Monday' },
  { label: 'Tuesday', value: 'Tuesday' },
  { label: 'Wednesday', value: 'Wednesday' },
  { label: 'Thursday', value: 'Thursday' },
  { label: 'Friday', value: 'Friday' },
  { label: 'Saturday', value: 'Saturday' },
];

export const weekDayOptionsWithPlaceholder = [
  { label: 'Choose starting day of the week', value: '', disabled: true },
  ...weekDayOptions,
];

export const breakDurationOptions = [
  { label: 'Choose break duration (in minutes)', value: '', disabled: true },
  { label: '15', value: '15' },
  { label: '30', value: '30' },
];

export const notificationTimingOptions = [
  { label: 'Never', value: 'Never' },
  { label: 'After 7 Days', value: 'After24Hours' },
  { label: 'After 3 Days', value: 'After48Hours' },
  { label: 'After 1 Day', value: 'After1Week' },
];

export const assignmentOptions = [
  { label: 'Best Fit', value: 'BestFit' },
  { label: 'After 7 Days', value: 'After24Hours' },
  { label: 'After 3 Days', value: 'After48Hours' },
  { label: 'After 1 Day', value: 'After1Week' },
  { label: 'None', value: 'None' },
];

export const teamVisibilityOptions = [
  { label: 'Never', value: 'Never' },
  { label: 'Only in same team', value: 'After24Hours' },
  { label: 'Always', value: 'After48Hours' },
];

export const shiftRemovalNotificationOptions = [
  { label: 'No Notification for shift removal', value: 'NoNotification' },
  { label: 'After 7 Days', value: 'After24Hours' },
  { label: 'After 3 Days', value: 'After48Hours' },
  { label: 'After 1 Day', value: 'After1Week' },
  { label: 'None', value: 'None' },
];

export const durationThresholdOptions = [
  { label: '15', value: 'Never' },
  { label: '20', value: 'After24Hours' },
  { label: '25', value: 'After48Hours' },
  { label: '30', value: 'After1Week' },
];

export const shiftComparisonOptions = [
  { label: 'Always', value: 'Never' },
  { label: 'Only if shorter', value: 'After24Hours' },
  { label: 'Only if longer', value: 'After48Hours' },
  { label: 'Custom threshold', value: 'After1Week' },
];
