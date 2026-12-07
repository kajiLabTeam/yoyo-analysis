import { useState } from 'react';

import { fetchHistoryPage } from '../historyApi';
import type { HistoryItem, HistoryPage, VideoChange } from '../types';

export interface UseHistoryListResult {
  items: readonly HistoryItem[];
  hasNextPage: boolean;
  isLoadingMore: boolean;
  errorMessage: string | null;
  loadMore: () => Promise<void>;
  removeItem: (historyId: string) => void;
  changeVideo: (change: VideoChange) => void;
}

/** 最初のページから始めて，続きの取得と，削除・動画の変更の反映を行う． */
export function useHistoryList(initialPage: HistoryPage): UseHistoryListResult {
  const [items, setItems] = useState(initialPage.items);
  const [nextCursor, setNextCursor] = useState(initialPage.nextCursor);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function loadMore(): Promise<void> {
    if (nextCursor === null || isLoadingMore) return;
    setIsLoadingMore(true);
    setErrorMessage(null);
    try {
      const page = await fetchHistoryPage({ cursor: nextCursor });
      setItems((current) => [...current, ...page.items]);
      setNextCursor(page.nextCursor);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setIsLoadingMore(false);
    }
  }

  function removeItem(historyId: string): void {
    setItems((current) => current.filter((item) => item.id !== historyId));
  }

  function changeVideo({ historyId, videoContentType }: VideoChange): void {
    setItems((current) =>
      current.map((item) => (item.id === historyId ? { ...item, videoContentType } : item)),
    );
  }

  return {
    items,
    hasNextPage: nextCursor !== null,
    isLoadingMore,
    errorMessage,
    loadMore,
    removeItem,
    changeVideo,
  };
}
