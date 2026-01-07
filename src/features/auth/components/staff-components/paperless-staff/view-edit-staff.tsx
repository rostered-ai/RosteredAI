import { Suspense, useEffect } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { StaffLayout } from '@/components/layouts/staff-layout';

import { Spinner } from '../../../../../components/ui/spinner';
import { useStaffTabs } from '../reuseablestores';

import { StaffTabs } from './staff-tabs';

export const ViewEditStaff = () => {
  const { activeTabs, resetStaffTabs } = useStaffTabs();

  useEffect(() => {
    return () => {
      resetStaffTabs();
    };
  }, []);

  return (
    <>
      <StaffLayout>
        <Suspense
          fallback={
            <div className="flex size-full items-center justify-center">
              <Spinner size="xl" />
            </div>
          }
        >
          <ErrorBoundary fallback={<div>Something went wrong!</div>}>
            <StaffTabs activeTab={activeTabs} />
          </ErrorBoundary>
        </Suspense>
      </StaffLayout>
    </>
  );
};
