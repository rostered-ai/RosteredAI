import { Suspense, useEffect } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { LocationLayout } from '../../../../../components/layouts/location-layout';
import { Spinner } from '../../../../../components/ui/spinner';
import { useLocationTabs } from '../../staff-components/reuseablestores';

import { EditLocationTabs } from './edit-location-tabs';

export const EditLocation = () => {
  const { activeTabs, changeActiveTab } = useLocationTabs();

  useEffect(() => {
    return () => {
      changeActiveTab('General');
    };
  }, []);

  return (
    <LocationLayout>
      <Suspense
        fallback={
          <div className="flex size-full items-center justify-center">
            <Spinner size="xl" />
          </div>
        }
      >
        <ErrorBoundary fallback={<div>Something went wrong!</div>}>
          <EditLocationTabs activeTab={activeTabs} />
        </ErrorBoundary>
      </Suspense>
    </LocationLayout>
  );
};
