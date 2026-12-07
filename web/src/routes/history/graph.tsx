import { createFileRoute } from '@tanstack/react-router';

import { HistoryLoadError, fetchAllHistoryItems, fetchUserNames } from '#/features/history-list';
import { SkillTrend } from '#/features/skill-trend';

export const Route = createFileRoute('/history/graph')({
  loader: async () => {
    const [items, userNames] = await Promise.all([fetchAllHistoryItems(), fetchUserNames()]);
    return { items, userNames };
  },
  component: SkillTrendPage,
  errorComponent: HistoryLoadError,
});

function SkillTrendPage() {
  const { items, userNames } = Route.useLoaderData();
  return <SkillTrend items={items} userNames={userNames} />;
}
