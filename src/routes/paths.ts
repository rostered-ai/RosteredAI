function path(root: string, sublink: string) {
  return `${root}${sublink}`;
}

export const ROOTS = {
  APP: '/app',
  ADMIN: '/admin',
  ADMINDASHBOARD: '/admin/dashboard',
  DASHBOARD: '/app/dashboard',
  HR: '/app/hr',
  STAFF: '/app/staff-registration',
  LOCATIONS: '/app/location-area',
  TIME_ATTENDANCE: '/app/time-attendance',
  NO_ACCESS: '/no-access',
};

export const PATH_APP = {
  ROOT: ROOTS.APP,

  dashboard: ROOTS.DASHBOARD,
  adminDashboard: ROOTS.ADMINDASHBOARD,

  hr: {
    root: ROOTS.HR,
    contracts: path(ROOTS.APP, '/contracts'),
    documents: path(ROOTS.APP, '/documents'),
  },
  staff: {
    root: ROOTS.STAFF,
    onboarding: path(ROOTS.APP, '/staff-onboard'),
    detail_page: path(ROOTS.APP, '/staff-detail'),
    leave: path(ROOTS.APP, '/leave'),
  },
  locations: {
    root: path(ROOTS.APP, '/location-area'),
  },
  time_attendance: {
    leave: path(ROOTS.APP, '/leave-requests'),
    unavailability: path(ROOTS.APP, '/unavailability-requests'),
  },
  tenant_settings: {
    root: path(ROOTS.APP, '/system-settings'),
    group_location: path(ROOTS.APP, '/system-settings/location-group'),
  },
  no_access: ROOTS.NO_ACCESS,
};
