import { PATH_APP } from '@/routes/paths';

export function getFirstPermittedRoute(permissions: any[]) {
  const MENU_CODE_ROUTE_MAP: Record<string, string> = {
    'Dashboard.Dashboard': PATH_APP.dashboard,

    // Staff
    'StaffManagement.StaffManagement': PATH_APP.staff.root,
    'StaffManagement.StaffListing': PATH_APP.staff.root,
    'StaffManagement.StaffOnboarding': PATH_APP.staff.onboarding,
    'StaffManagement.StaffDetailsProfile': PATH_APP.staff.detail_page,

    // HR
    'HR.HR': PATH_APP.hr.root,
    'HR.ContractsDocuments': PATH_APP.hr.contracts, // FIXED
    // Add missing HR items if needed
    // 'HR.PayConditionsAwards': PATH_APP.hr.pay_conditions,
    // 'HR.Superannuation': PATH_APP.hr.superannuation,

    // Locations
    'LocationsAreas.LocationsAreas': PATH_APP.locations.root,

    // Leave
    'Leave.Leave': PATH_APP.staff.leave,

    // Unavailability
    'Unavailability.Unavailability': PATH_APP.time_attendance.unavailability,

    // Tenant Settings
    'Settings.Settings': PATH_APP.tenant_settings.root,
  };
  // 1️⃣ Get all allowed permissions
  const allowed = permissions.filter(
    (p) =>
      p.isView === true ||
      p.isManage === true ||
      p.isDelete === true ||
      p.isDisplay === true,
  );

  if (allowed.length === 0) return PATH_APP.no_access;

  // 2️⃣ Loop through allowed items in order, find first matching route
  for (const perm of allowed) {
    const route = MENU_CODE_ROUTE_MAP[perm.menuCode];
    if (route) return route;
  }

  return PATH_APP.no_access;
}
