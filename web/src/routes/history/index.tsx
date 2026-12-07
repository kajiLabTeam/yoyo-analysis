import { createFileRoute } from '@tanstack/react-router';

import { HistoryList, HistoryLoadError, fetchHistoryPage } from '#/features/history-list';

export const Route = createFileRoute('/history/')({
  loader: () => fetchHistoryPage({ cursor: null }),
  component: HistoryListPage,
  errorComponent: HistoryLoadError,
});

function HistoryListPage() {
  return <HistoryList initialPage={Route.useLoaderData()} />;
}
