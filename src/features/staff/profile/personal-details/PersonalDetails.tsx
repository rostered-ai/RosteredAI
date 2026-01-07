/* eslint-disable import/no-unresolved */
import { useRef } from 'react';
import StaffEmergencyContacts from '@/features/auth/components/staff-components/manual-staff/staff-emergency-contacts';
import StaffLocationArea from '@/features/auth/components/staff-components/manual-staff/staff-location-area';
import {
  StaffFormLayout,
  StaffFormLayoutHandles,
} from '@/features/auth/components/staff-components/paperless-staff/staff-form-header-layout';
import { StaffPersonalDetails } from './staff-personal-details';

const PersonalDetails = () => {
  const formRef = useRef<StaffFormLayoutHandles>(null);

  const handleChildNext = () => {
    formRef.current?.handleNext();
  };

  const handleChildBack = () => {
    formRef.current?.handleBack();
  };
  const staffTabs = [
    {
      content: <StaffPersonalDetails handleNext={handleChildNext} />,
      label: `Personal Details`,
    },
    {
      content: (
        <StaffLocationArea
          handleBack={handleChildBack}
          handleNext={handleChildNext}
        />
      ),
      label: 'Location/Areas',
    },
    {
      content: <StaffEmergencyContacts handleBack={handleChildBack} />,
      label: 'Emergency Contacts',
    },
  ];

  return <StaffFormLayout ref={formRef} tabs={staffTabs} />;
};

export default PersonalDetails;
