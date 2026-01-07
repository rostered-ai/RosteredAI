import { QueryClient } from '@tanstack/react-query';
import { LoaderFunctionArgs } from 'react-router-dom';

import { ContentLayout } from '@/components/layouts';
import { getDiscussionsQueryOptions } from '@/features/discussions/api/get-discussions';
import { Scheduler } from '@/features/scheduler/components/scheduler';

export const SchedulerLoader =
  (queryClient: QueryClient) =>
  async ({ request }: LoaderFunctionArgs) => {
    const url = new URL(request.url);

    const page = Number(url.searchParams.get('page') ?? 1);

    const query = getDiscussionsQueryOptions({ page });

    return (
      queryClient.getQueryData(query.queryKey) ??
      (await queryClient.fetchQuery(query))
    );
  };

export const SchedulerRoute = () => {
  //const queryClient = useQueryClient();
  return (
    <ContentLayout title="Scheduler">
      <div className="mt-12">
        <Scheduler></Scheduler>
      </div>
    </ContentLayout>
  );
};
