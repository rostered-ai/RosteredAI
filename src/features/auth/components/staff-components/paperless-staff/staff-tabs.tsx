/* eslint-disable import/no-unresolved */
import React, { useRef } from 'react';

import { STAFF_TABS } from '@/constants/staff-tabs';

import { AddStaffAuditHistory } from '../manual-staff/addstaffaudithistorytable';
import StaffEmergencyContacts from '../manual-staff/staff-emergency-contacts';
import StaffLocationArea from '../manual-staff/staff-location-area';
import { StaffPermissionLevelTab } from '../manual-staff/staff-permission-level';
import { StaffPersonalDetails } from '../manual-staff/staff-personal-details';

import {
  StaffFormLayout,
  StaffFormLayoutHandles,
} from './staff-form-header-layout';
import StaffHr from '../manual-staff/Staff_Hr';
import { LeaveUnavailabilityLayout } from '../leave&unavailability/LeaveUnavailabilityLayout';
import ContractAndDocuments from '../hr/contractAndDocuments/contractAndDocuments';
import TaxDeclaration from '../tax-declaration/taxDeclaration';
import BankAndSuperFund from '../bank/bankAndSuperFund';
import StaffQualification from '../qualification/StaffQualification';

interface StepperFormProps {
  activeTab: string;
}

export const StaffTabs: React.FC<StepperFormProps> = ({ activeTab }) => {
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
        <StaffPermissionLevelTab
          handleNext={handleChildNext}
          handleBack={handleChildBack}
        />
      ),
      label: 'Permission Levels',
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
      content: (
        <StaffEmergencyContacts
          handleBack={handleChildBack}
          handleNext={handleChildNext}
        />
      ),
      label: 'Emergency Contacts',
    },
    {
      content: <TaxDeclaration handleBack={handleChildBack} />,
      label: 'Tax Declaration',
    },
  ];
  const HrTabs = [
    {
      content: <ContractAndDocuments />,
      label: 'Contract & Docs',
    },
    {
      content: <StaffQualification />,
      label: 'Qualification',
    },
  ];
  const AuditTabs = [
    {
      content: <StaffPersonalDetails />,
      label: '1 Personal Details',
    },
  ];

  switch (activeTab) {
    case STAFF_TABS.PERSONAL:
      return <StaffFormLayout ref={formRef} tabs={staffTabs} />;
    case STAFF_TABS.PAY_CONDITIONS:
      return <div>Invalid Step</div>;

    case STAFF_TABS.TIME_AND_ATTENDANCE:
      return <div>Invalid Step</div>;
    case STAFF_TABS.LEAVE_AND_UNAVAILABILITY:
      return <LeaveUnavailabilityLayout />;
    case STAFF_TABS.EMPLOYEE_AUDIT_HISTORY:
      return (
        <StaffFormLayout
          title="Employee Audit History"
          // buttons={areasButtons}
          titleComponent={<AddStaffAuditHistory />}
        />
      );
    case STAFF_TABS.HR:
      return <StaffHr ref={formRef} tabs={HrTabs} />;
    case STAFF_TABS.BANK_DETAILS:
      return <BankAndSuperFund />;
    default:
      return <div>Invalid Step</div>;
  }
};
