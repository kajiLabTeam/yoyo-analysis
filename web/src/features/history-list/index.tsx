import { PageContainer } from '#/components/ui/PageContainer';
import { PageHeading } from '#/components/ui/PageHeading';

import { HistoryItemCard } from './components/HistoryItemCard';
import { HistoryLoadError } from './components/HistoryLoadError';
import { HistoryLoadMore } from './components/HistoryLoadMore';
import { HistoryNav } from './components/HistoryNav';
import { useHistoryList } from './hooks/useHistoryList';
import type { HistoryPage } from './types';

export { fetchAllHistoryItems, fetchHistoryPage, fetchUserNames } from './historyApi';
export type { HistoryItem } from './types';
export { HistoryLoadError };

interface HistoryListProps {
  initialPage: HistoryPage;
}

export function HistoryList({ initialPage }: HistoryListProps) {
  const { items, hasNextPage, isLoadingMore, errorMessage, loadMore, removeItem, changeVideo } =
    useHistoryList(initialPage);

  return (
    <PageContainer>
      <PageHeading>履歴一覧</PageHeading>
      <HistoryNav />
      {items.length === 0 && <p>履歴はまだありません．</p>}
      {items.map((item) => (
        <HistoryItemCard
          key={item.id}
          item={item}
          onHistoryDeleted={removeItem}
          onVideoChanged={changeVideo}
        />
      ))}
      <HistoryLoadMore
        hasNextPage={hasNextPage}
        isLoading={isLoadingMore}
        errorMessage={errorMessage}
        onMoreRequested={loadMore}
      />
    </PageContainer>
  );
}
