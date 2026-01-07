export const LOCATION_TABS = {
  GENERAL: 'General',
  AREAS: 'Areas',
  SCHEDULING: 'Scheduling',
  TIMESHEETS: 'Timesheets',
  HOLIDAYS_EVENTS: 'Holidays & Events',
} as const;

export type LocationTab = keyof typeof LOCATION_TABS;
