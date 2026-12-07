import { PageContainer } from '#/components/ui/PageContainer';
import { PageHeading } from '#/components/ui/PageHeading';

import { HistoryItemCard } from './components/HistoryItemCard';
import { HistoryNav } from './components/HistoryNav';
import { SAMPLE_HISTORY } from './sampleHistory';

export function HistoryList() {
  return (
    <PageContainer>
      <PageHeading>履歴一覧</PageHeading>
      <HistoryNav />
      {SAMPLE_HISTORY.map((item) => (
        <HistoryItemCard key={item.id} item={item} />
      ))}
    </PageContainer>
  );
}
