import { DashboardLayout } from '@/components/layouts';
import { Spinner } from '@/components/ui/spinner';
import React, { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Outlet } from 'react-router-dom';
import NoAccessContent from './NoAccessContent';

export const NoAccess = () => {
  return (
    <DashboardLayout title="Access Denied">
      <Suspense
        fallback={
          <div className="flex size-full items-center justify-center">
            <Spinner size="xl" />
          </div>
        }
      >
        <ErrorBoundary
          key={location.pathname}
          fallback={<div>Something went wrong!</div>}
        >
          <Outlet />
        </ErrorBoundary>
      </Suspense>
      <NoAccessContent />
    </DashboardLayout>
  );
};
