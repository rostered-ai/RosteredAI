import React from 'react';
import AppHeader from '@/components/layouts/AppPageLayout/AppHeader';
import { AppPageLayout } from '@/components/layouts/AppPageLayout/AppPageLayout';
import AppSidebar from '@/components/layouts/AppPageLayout/AppSidebar';
import { getStaffAI } from '@/lib/auth';

const ProfileLayout = ({ children }: { children: React.ReactNode }) => {
  const getUser = getStaffAI();
  const user = getUser?.firstName + ' ' + getUser?.lastName || '';
  const email = getUser?.emailAddress || '';

  const breadcrumbs = [
    { label: 'Home', path: '/staff/profiles' },
    { label: user || 'User Profile' },
  ];

  return (
    <AppPageLayout
      breadcrumbs={breadcrumbs}
      header={<AppHeader user={user} email={email} />}
      sidebar={<AppSidebar iconSize="50" />}
    >
      {children}
    </AppPageLayout>
  );
};

export default ProfileLayout;
