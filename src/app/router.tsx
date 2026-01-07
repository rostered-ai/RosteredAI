import { QueryClient, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import {
  LoaderFunctionArgs,
  RouterProvider,
  createBrowserRouter,
} from 'react-router-dom';

import { AdminProtectedRoute, ProtectedRoute, NoAuthRoute } from '@/lib/auth';

import { AppRoot } from './routes/app/root';
import { RequirePermission } from '@/auth/requirePermission';
import { PermissionProvider } from '@/context/permission-context';
import { loginUserDetails } from '@/features/auth/authslice';
import { useSelector } from 'react-redux';

export const createAppRouter = (queryClient: QueryClient) =>
  createBrowserRouter([
    {
      path: '/',
      lazy: async () => {
        const { LoginRoute } = await import('./routes/auth/login');
        return {
          Component: () => (
            <NoAuthRoute>
              <LoginRoute />
            </NoAuthRoute>
          ),
        };
      },
    },
    {
      path: '/auth/register',
      lazy: async () => {
        const { TenantRegistration } = await import(
          '../features/auth/components/tenant-components/tenantregistrationmain'
        );
        return {
          Component: () => (
            <NoAuthRoute>
              <TenantRegistration />
            </NoAuthRoute>
          ),
        };
      },
    },
    {
      path: '/auth/forgot-password',
      lazy: async () => {
        const { ForgotPasswordPage } = await import(
          '../features/auth/components/forgotpasswordpage'
        );
        return {
          Component: () => (
            <NoAuthRoute>
              <ForgotPasswordPage />
            </NoAuthRoute>
          ),
        };
      },
    },
    {
      path: '/invite-user',
      lazy: async () => {
        const { EmailAddScreen } = await import(
          '../features/auth/components/invite-screens/EmailAddScreen'
        );
        return {
          Component: () => (
            <NoAuthRoute>
              <EmailAddScreen />
            </NoAuthRoute>
          ),
        };
      },
    },
    {
      path: '/invite-link-email-verify',
      lazy: async () => {
        const { EmailVerifyOTPScreen } = await import(
          '../features/auth/components/invite-screens/VerifyEmail'
        );
        return {
          Component: () => (
            <NoAuthRoute>
              <EmailVerifyOTPScreen />
            </NoAuthRoute>
          ),
        };
      },
    },
    {
      path: '/invite-link-details-add',
      lazy: async () => {
        const { InviteLinkDetailsAdd } = await import(
          '../features/auth/components/invite-screens/MobilePasswordAdd'
        );
        return {
          Component: () => (
            <NoAuthRoute>
              <InviteLinkDetailsAdd />
            </NoAuthRoute>
          ),
        };
      },
    },
    {
      path: '/invite-link-complete',
      lazy: async () => {
        const { FinalNotifiedPage } = await import(
          '../features/auth/components/invite-screens/FinalNotifiedPage'
        );
        return {
          Component: () => (
            <NoAuthRoute>
              <FinalNotifiedPage />
            </NoAuthRoute>
          ),
        };
      },
    },
    {
      path: '/auth/new-password',
      lazy: async () => {
        const { SetupPasswordPage } = await import(
          '../features/auth/components/setuppasswordpage'
        );
        return {
          Component: () => (
            <NoAuthRoute>
              <SetupPasswordPage />
            </NoAuthRoute>
          ),
        };
      },
    },
    {
      path: '/auth/tenant-registration',
      lazy: async () => {
        const { TenantRegisterRoute } = await import(
          './routes/auth/tenantregistration'
        );
        return {
          Component: () => (
            <NoAuthRoute>
              <TenantRegisterRoute />
            </NoAuthRoute>
          ),
        };
      },
    },
    {
      path: '/auth/staff-registration',
      lazy: async () => {
        const { StaffRegisterRoute } = await import(
          './routes/auth/staffregistration'
        );
        return {
          Component: () => (
            <NoAuthRoute>
              <StaffRegisterRoute />
            </NoAuthRoute>
          ),
        };
      },
    },
    {
      path: '/scheduler',
      lazy: async () => {
        const { SchedulerRoute } = await import('./routes/auth/schedulerAuth');
        return { Component: SchedulerRoute };
      },
    },
    {
      path: '/auth/login',
      lazy: async () => {
        const { LoginRoute } = await import('./routes/auth/login');
        return {
          Component: () => (
            <NoAuthRoute>
              <LoginRoute />
            </NoAuthRoute>
          ),
        };
      },
    },
    {
      path: '/app',
      element: (
        <ProtectedRoute>
          <AppRoot />
        </ProtectedRoute>
      ),
      children: [
        {
          path: 'discussions',
          lazy: async () => {
            const { DiscussionsRoute } = await import(
              './routes/app/discussions/discussions'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Add Staff">
                  <DiscussionsRoute />
                </RequirePermission>
              ),
            };
          },
          loader: async (args: LoaderFunctionArgs) => {
            const { discussionsLoader } = await import(
              './routes/app/discussions/discussions'
            );
            return discussionsLoader(queryClient)(args);
          },
        },
        {
          path: 'tenant-registration',
          lazy: async () => {
            const { TenantRegistration } = await import(
              '../features/auth/components/tenant-components/tenantregistrationdashboard'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="StaffManagement.StaffManagement">
                  <TenantRegistration />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'staff-registration',
          lazy: async () => {
            const { StaffManagement } = await import(
              '../features/auth/components/staff-components/staff-dashboard/staffmanagementdashboard'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="StaffManagement.StaffListing">
                  <StaffManagement />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'invite-link-request',
          lazy: async () => {
            const { InviteLinkRequestDashboard } = await import(
              '../features/auth/components/staff-components/invite-link/inviteLinkRequestDashboard'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="StaffManagement.StaffManagement">
                  <InviteLinkRequestDashboard />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'add-new-staff',
          lazy: async () => {
            const { StaffRegisterStep1Dashboard } = await import(
              '../features/auth/components/staff-components/staffregistrationdashboard'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="StaffManagement.StaffManagement">
                  <StaffRegisterStep1Dashboard />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'add-new-paperless-staff',
          lazy: async () => {
            const { StaffSteps } = await import(
              '../features/auth/components/staff-components/staffstepper'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="StaffManagement.StaffManagement">
                  <StaffSteps />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'staff-details',
          lazy: async () => {
            const { ViewEditStaff } = await import(
              '../features/auth/components/staff-components/paperless-staff/view-edit-staff'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="StaffManagement.StaffDetailsProfile">
                  <ViewEditStaff />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'manual-staff-enroll',
          lazy: async () => {
            const { ManualStaffRoute } = await import(
              '../features/auth/components/staff-components/manual-staff/manualstaffroot'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="StaffManagement.StaffManagement">
                  <ManualStaffRoute />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'staff-onboard',
          lazy: async () => {
            const { StaffOnboardDashboard } = await import(
              '../features/auth/components/staff-components/staffonboardingdashboard'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="StaffManagement.StaffManagement">
                  <StaffOnboardDashboard />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'location-area',
          lazy: async () => {
            const { LocationAreaRoot } = await import(
              '../features/auth/components/location-area/locationarearoot'
            );
            return {
              Component: () => (
                <RequirePermission
                  menuCode={[
                    'LocationsAreas.TimesheetRules',
                    'LocationsAreas.SchedulingRules',
                    'LocationsAreas.Events',
                    'LocationsAreas.LocationManagement',
                    'LocationsAreas.PublicHolidays',
                    'LocationsAreas.LocationsAreas',
                    'LocationsAreas.AreaManagement',
                  ]}
                >
                  <LocationAreaRoot />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'edit-location',
          lazy: async () => {
            const { EditLocation } = await import(
              '../features/auth/components/location-area/edit-location/edit-location'
            );
            return {
              Component: () => (
                <RequirePermission
                  menuCode={[
                    'LocationsAreas.TimesheetRules',
                    'LocationsAreas.SchedulingRules',
                    'LocationsAreas.Events',
                    'LocationsAreas.LocationManagement',
                    'LocationsAreas.PublicHolidays',
                    'LocationsAreas.LocationsAreas',
                    'LocationsAreas.AreaManagement',
                  ]}
                >
                  <EditLocation />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'scheduler',
          lazy: async () => {
            const { SchedulerRoute } = await import(
              './routes/auth/schedulerAuth'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Add Staff">
                  <SchedulerRoute />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'new-area',
          lazy: async () => {
            const { AreaMain } = await import(
              '../features/auth/components/location-area/areamain'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Add Staff">
                  <AreaMain />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'new-location',
          lazy: async () => {
            const { LocationMain } = await import(
              '../features/auth/components/location-area/locationmain'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Add Staff">
                  <LocationMain />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'staff-question',
          lazy: async () => {
            const { StaffQuestionDashboard } = await import(
              '../features/auth/components/staff-components/staffonboardingquestion'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Add Staff">
                  <StaffQuestionDashboard />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'discussions/:discussionId',
          lazy: async () => {
            const { DiscussionRoute } = await import(
              './routes/app/discussions/discussion'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Add Staff">
                  <DiscussionRoute />
                </RequirePermission>
              ),
            };
          },

          loader: async (args: LoaderFunctionArgs) => {
            const { discussionLoader } = await import(
              './routes/app/discussions/discussion'
            );
            return discussionLoader(queryClient)(args);
          },
        },
        {
          path: 'timesheet',
          lazy: async () => {
            const { TimesheetPage } = await import(
              '../features/auth/components/time-attendance/timesheets/TimesheetPage'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Leave.Leave">
                  <TimesheetPage />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'leave-requests',
          lazy: async () => {
            const { LeaveRequest } = await import(
              '../features/auth/components/time-attendance/leave-request/leave-request'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Leave.Leave">
                  <LeaveRequest />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'unavailability-requests',
          lazy: async () => {
            const { UnavailabilityRequest } = await import(
              '../features/auth/components/time-attendance/unavailability-request/unavailability-request'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Unavailability.Unavailability">
                  <UnavailabilityRequest />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'hr',
          lazy: async () => {
            const { HrDashboard } = await import(
              '../features/auth/components/contract/Hr_Dashboard'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="HR.HR">
                  <HrDashboard />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'system-settings',
          lazy: async () => {
            const { Systemsettings } = await import(
              '../features/auth/components/system-settings/system-settings'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Settings.Settings">
                  <Systemsettings />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'system-settings/manage-permissions',
          lazy: async () => {
            const { ManagePermissionsDashboard } = await import(
              '../features/auth/components/system-settings/permissions/Manage Permissions/ManagePermissionsDashboard'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Settings.Settings">
                  <ManagePermissionsDashboard />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'qualifications-list',
          lazy: async () => {
            const { QualificationsList } = await import(
              '../features/auth/components/system-settings/qualifications/QualificationsList'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Settings.Settings">
                  <QualificationsList />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'system-settings/location-group',
          lazy: async () => {
            const { LocaionGrouplist } = await import(
              '../features/auth/components/system-settings/locationGroup/LocationGroupList'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Settings.Settings">
                  <LocaionGrouplist />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'system-settings/public-holidays-events',
          lazy: async () => {
            const { HolidayEvents } = await import(
              '../features/auth/components/system-settings/holidayEvents/HolidayEvents'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Settings.Settings">
                  <HolidayEvents />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'onboarding_process',
          lazy: async () => {
            const module = await import(
              '../features/auth/components/contract/onboardingProcess/OnboardingProcessdashboard'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="HR.ContractsDocuments">
                  <module.default />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'contract-template-list',
          lazy: async () => {
            const { ContractTemplateList } = await import(
              '../features/auth/components/contract/contract-list'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="HR.ContractsDocuments">
                  <ContractTemplateList />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'document-list',
          lazy: async () => {
            const { DocumentList } = await import(
              '../features/auth/components/contract/document-list'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="HR.ContractsDocuments">
                  <DocumentList />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'version-history-list',
          lazy: async () => {
            const { VersionHistoryDashboard } = await import(
              '../features/auth/components/contract/versionHistory/VersionHistoryDashboard'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="HR.ContractsDocuments">
                  <VersionHistoryDashboard />
                </RequirePermission>
              ),
              ErrorBoundary: () => <div>Something went Wrong.</div>,
            };
          },
        },
        {
          path: 'users',
          lazy: async () => {
            const { UsersRoute } = await import('./routes/app/users');
            return {
              Component: () => (
                <RequirePermission menuCode="Add Staff">
                  <UsersRoute />
                </RequirePermission>
              ),
            };
          },

          loader: async () => {
            const { usersLoader } = await import('./routes/app/users');
            return usersLoader(queryClient)();
          },
        },
        {
          path: 'profile',
          lazy: async () => {
            const { ProfileRoute } = await import('./routes/app/profile');
            return {
              Component: () => (
                <RequirePermission menuCode="Add Staff">
                  <ProfileRoute />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'dashboard',
          lazy: async () => {
            const { DashboardRoute } = await import('./routes/app/dashboard');
            return {
              Component: () => (
                <RequirePermission menuCode="Dashboard.Dashboard">
                  <DashboardRoute />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'leave',
          lazy: async () => {
            const { MyLeaveUnavailability } = await import(
              '../features/staff/leave/myleave/myleave-unavailability'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Leave.Leave">
                  <MyLeaveUnavailability />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'profiles',
          lazy: async () => {
            const { ProfileDashboard } = await import(
              '../features/staff/profile/ProfileDashboard'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Leave.Leave">
                  <ProfileDashboard />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'scheduler',
          lazy: async () => {
            const { SchedulerRoute } = await import(
              './routes/app/scheduler/scheduler'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Add Staff">
                  <SchedulerRoute />
                </RequirePermission>
              ),
            };
          },
          loader: async (args: LoaderFunctionArgs) => {
            const { SchedulerLoader } = await import(
              './routes/app/scheduler/scheduler'
            );
            return SchedulerLoader(queryClient)(args);
          },
        },
      ],
    },
    {
      path: '/admin',
      element: (
        <AdminProtectedRoute>
          <AppRoot />
        </AdminProtectedRoute>
      ),
      children: [
        {
          path: 'settings',
          lazy: async () => {
            const { SettingRoot } = await import(
              '../features/auth/components/admin-components/settingroot'
            );
            return {
              Component: () => <SettingRoot />,
            };
          },
        },
        {
          path: 'manage-user',
          lazy: async () => {
            const { UserManagement } = await import(
              '../features/auth/components/admin-components/user-management'
            );
            return {
              Component: () => <UserManagement />,
            };
          },
        },
        {
          path: 'system-messages',
          lazy: async () => {
            const { SystemMessages } = await import(
              '../features/auth/components/admin-components/system-messages'
            );
            return {
              Component: () => <SystemMessages />,
            };
          },
        },
        {
          path: 'qualifications-templates',
          lazy: async () => {
            const { QualificationManagement } = await import(
              '../features/auth/components/admin-components/qualification-admin/QualificationList'
            );
            return { Component: QualificationManagement };
          },
        },
        {
          path: 'holiday-templates',
          lazy: async () => {
            const { HolidayManagement } = await import(
              '../features/auth/components/admin-components/holiday/HolidayManagement'
            );
            return { Component: HolidayManagement };
          },
        },
        {
          path: 'manage-awards',
          lazy: async () => {
            const { ManageAwards } = await import(
              '../features/auth/components/admin-components/manage-awards/manageAwards'
            );
            return { Component: ManageAwards };
          },
        },
        {
          path: 'manage-organisation',
          lazy: async () => {
            const { ManageOrganisation } = await import(
              '../features/auth/components/admin-components/manage-organization'
            );
            return {
              Component: () => <ManageOrganisation />,
            };
          },
        },
        {
          path: 'add-business-account',
          lazy: async () => {
            const { AddBusinessAccount } = await import(
              '../features/auth/components/admin-components/add-business-account'
            );
            return {
              Component: () => <AddBusinessAccount />,
            };
          },
        },
        {
          path: 'profile',
          lazy: async () => {
            const { ProfileRoute } = await import('./routes/app/profile');
            return {
              Component: () => <ProfileRoute />,
            };
          },
        },
        {
          path: 'dashboard',
          lazy: async () => {
            const { DashboardRoute } = await import('./routes/app/dashboard');
            return {
              Component: () => <DashboardRoute />,
            };
          },
        },
        {
          path: 'leave',
          lazy: async () => {
            const { MyLeaveUnavailability } = await import(
              '../features/staff/leave/myleave/myleave-unavailability'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Leave.Leave">
                  <MyLeaveUnavailability />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'profile',
          lazy: async () => {
            const { ProfileRoute } = await import('./routes/app/profile');
            return {
              Component: () => (
                <RequirePermission menuCode="Add Staff">
                  <ProfileRoute />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'profiles',
          lazy: async () => {
            const { ProfileDashboard } = await import(
              '../features/staff/profile/ProfileDashboard'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="Add Staff">
                  <ProfileDashboard />
                </RequirePermission>
              ),
            };
          },
        },
        {
          path: 'profiles/contract/:id',
          lazy: async () => {
            const { ViewContract } = await import(
              '../features/staff/profile/Hr/ViewContract'
            );
            return {
              Component: () => (
                <RequirePermission menuCode="HR.ContractsDocuments">
                  <ViewContract />
                </RequirePermission>
              ),
            };
          },
        },
      ],
    },
    // {
    //   path: '/staff',
    //   element: (
    //     <StaffProtectedRoute>
    //       <AppRoot />
    //     </StaffProtectedRoute>
    //   ),
    //   children: [
    //     {
    //       path: 'overview',
    //       lazy: async () => {
    //         const { StaffOverview } = await import(
    //           '../features/staff/staff-overview'
    //         );
    //         return {
    //           Component: () => (
    //             <RequirePermission menuCode="Add Staff">
    //               <StaffOverview />
    //             </RequirePermission>
    //           ),
    //         };
    //       },
    //     },
    //     // {
    //     //   path: 'leave',
    //     //   lazy: async () => {
    //     //     const { MyLeaveUnavailability } = await import(
    //     //       '../features/staff/leave/myleave/myleave-unavailability'
    //     //     );
    //     //     return {
    //     //       Component: () => (
    //     //         <RequirePermission menuCode="Leave.Leave">
    //     //           <MyLeaveUnavailability />
    //     //         </RequirePermission>
    //     //       ),
    //     //     };
    //     //   },
    //     // },
    //     {
    //       path: 'profile',
    //       lazy: async () => {
    //         const { ProfileRoute } = await import('./routes/app/profile');
    //         return {
    //           Component: () => (
    //             <RequirePermission menuCode="Add Staff">
    //               <ProfileRoute />
    //             </RequirePermission>
    //           ),
    //         };
    //       },
    //     },
    //     {
    //       path: 'profiles',
    //       lazy: async () => {
    //         const { ProfileDashboard } = await import(
    //           '../features/staff/profile/ProfileDashboard'
    //         );
    //         return {
    //           Component: () => (
    //             <RequirePermission menuCode="Add Staff">
    //               <ProfileDashboard />
    //             </RequirePermission>
    //           ),
    //         };
    //       },
    //     },
    //     {
    //       path: 'profiles/contract/:id',
    //       lazy: async () => {
    //         const { ViewContract } = await import(
    //           '../features/staff/profile/Hr/ViewContract'
    //         );
    //         return {
    //           Component: () => (
    //             <RequirePermission menuCode="Add Staff">
    //               <ViewContract />
    //             </RequirePermission>
    //           ),
    //         };
    //       },
    //     },
    //   ],
    // },
    {
      path: '*',
      lazy: async () => {
        const { NotFoundRoute } = await import('./routes/not-found');
        return { Component: NotFoundRoute };
      },
    },
    {
      path: '/no-access',
      lazy: async () => {
        const { NoAccess } = await import('../pages/NoAccess');
        return { Component: NoAccess };
      },
    },
  ]);

export const AppRouter = () => {
  const queryClient = useQueryClient();
  const auth = useSelector(loginUserDetails);

  const router = useMemo(() => createAppRouter(queryClient), [queryClient]);

  return (
    <PermissionProvider auth={auth}>
      <RouterProvider router={router} />
    </PermissionProvider>
  );
};
