import React, { useRef, useState } from 'react';

import { LOCATION_TABS } from '../../../../../constants/location-tabs';

import ArchiveLocationDialog from './archive-location-dialog';
import { Areas } from './areas-edit-location-tab';
import { BreaksTab } from './breaks-tab';
import { CoreSettingsForm } from './core-settings-tab';
import DeleteLocationDialog from './delete-location-dialog';
import { EditLocationDetails } from './edit-location-details';
import { EditLocationOtherDetails } from './edit-other-details';
import { LocationFormLayout } from './location-form-header-layout';
import { ReportingForm } from './reporting-tab';
import { ShiftManagementForm } from './shift-management-tab';
import { SwapAndOfferSettingsForm } from './swap-and-offer-setting';
import { TeamMemberPermissions } from './team-member-permission';
import { TimeTrackingSettings } from './time-tracking-setting';
import { TimeSheetAppoving } from './timesheet-appoving';
import { TimeSheetIssues } from './timesheet-issue';
import { UnscheduledShift } from './unscheduled-shift';
import LocationComplianceTab from './LocationComplianceTab';
import HolidayAndEvents from './holiday-and-events';
import { uerLocationDetails } from '../../staff-components/reuseablestores';

interface StepperFormProps {
  activeTab: string;
}

const areasButtons = [
  {
    label: 'Save & Update',
    variant: 'primary' as const,
    onClick: () => console.log('Save clicked'),
  },
];

const schedulingTabs = [
  {
    label: 'Core Settings',
    content: <CoreSettingsForm />,
  },
  {
    label: 'Shift Management',
    content: <ShiftManagementForm />,
  },
  {
    label: 'Swap and Offer Settings',
    content: <SwapAndOfferSettingsForm />,
  },
  {
    label: 'Reporting',
    content: <ReportingForm />,
  },
];
const timeSheetTabs = [
  {
    label: 'Time Tracking Settings',
    content: <TimeTrackingSettings />,
  },
  {
    label: 'Team member permissions',
    content: <TeamMemberPermissions />,
  },
  {
    label: 'Timesheet approving',
    content: <TimeSheetAppoving />,
  },
  {
    label: 'Unscheduled shifts',
    content: <UnscheduledShift />,
  },
  {
    label: 'Breaks',
    content: <BreaksTab />,
  },
  {
    label: 'Timesheet issues',
    content: <TimeSheetIssues />,
  },
];
const schedulingButtons = [
  {
    label: 'Save & Update',
    variant: 'primary' as const,
    onClick: () => console.log('Save clicked'),
  },
];

export const EditLocationTabs: React.FC<StepperFormProps> = React.memo(
  ({ activeTab }) => {
    const { locationDetails } = uerLocationDetails();
    const submitFormRef = useRef<() => void>(() => {});
    const tabNavigationRef = useRef<((tabIndex: number) => void) | null>(null);
    const [openDialog, setOpenDialog] = useState<boolean>(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSaveUpdate = () => {
      submitFormRef.current();
    };
    const handleDialogClose = () => {
      setOpenDialog(false);
    };
    const handleDialogOpen = () => {
      setOpenDialog(true);
    };
    const handleDeleteDialogClose = () => {
      setOpenDeleteDialog(false);
    };
    const handleDeleteDialogOpen = () => {
      setOpenDeleteDialog(true);
    };
    const locationButtons = [
      {
        label: 'Archive Location',
        variant: 'light-primary' as const,
        onClick: handleDialogOpen,
      },
      {
        label: 'Delete Location',
        variant: 'danger' as const,
        onClick: handleDeleteDialogOpen,
      },
      {
        label: isLoading ? 'Saving...' : 'Save & Update',
        variant: 'primary' as const,
        onClick: handleSaveUpdate,
        disabled: isLoading,
      },
    ];
    const locationTabs = [
      {
        label: 'Location Details',
        content: (
          <EditLocationDetails
            submitRef={submitFormRef}
            setLoading={setIsLoading}
            tabNavigationRef={tabNavigationRef}
          />
        ),
      },
      {
        label: 'Location Compliance',
        content: (
          <LocationComplianceTab
            submitRef={submitFormRef}
            setLoading={setIsLoading}
            tabNavigationRef={tabNavigationRef}
          />
        ),
      },
      {
        label: 'Other Details',
        content: <EditLocationOtherDetails />,
      },
    ];
    switch (activeTab) {
      case LOCATION_TABS.GENERAL:
        return (
          <>
            <LocationFormLayout
              tabs={locationTabs}
              buttons={locationButtons}
              tabNavigationRef={tabNavigationRef}
            />
            {openDialog && (
              <ArchiveLocationDialog
                open={openDialog}
                onClose={handleDialogClose}
              />
            )}
            {openDeleteDialog && (
              <DeleteLocationDialog
                open={openDeleteDialog}
                onClose={handleDeleteDialogClose}
              />
            )}
          </>
        );
      case LOCATION_TABS.AREAS:
        return (
          <LocationFormLayout
            title="Areas"
            // buttons={areasButtons}
            titleComponent={<Areas />}
          />
        );

      case LOCATION_TABS.SCHEDULING:
        return (
          <LocationFormLayout
            tabs={schedulingTabs}
            buttons={schedulingButtons}
          />
        );
      case LOCATION_TABS.TIMESHEETS:
        return (
          // <div>Invalid Step</div>
          <LocationFormLayout
            tabs={timeSheetTabs}
            buttons={schedulingButtons}
          />
        );
      case LOCATION_TABS.HOLIDAYS_EVENTS:
        return (
          <HolidayAndEvents
            tenantLocationId={locationDetails?.tenantLocationId}
          />
        );
      default:
        return <div>Invalid Step</div>;
    }
  },
);
