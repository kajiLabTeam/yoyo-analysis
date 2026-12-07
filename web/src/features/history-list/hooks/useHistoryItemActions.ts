import { useState } from 'react';

import type { VideoChange } from '../types';
import { requestHistoryDelete, requestVideoDelete, requestVideoUpload } from '../historyApi';

interface UseHistoryItemActionsOptions {
  historyId: string;
  onHistoryDeleted: (historyId: string) => void;
  onVideoChanged: (change: VideoChange) => void;
}

export interface UseHistoryItemActionsResult {
  isBusy: boolean;
  errorMessage: string | null;
  deleteHistory: () => Promise<void>;
  uploadVideo: (file: File) => Promise<void>;
  deleteVideo: () => Promise<void>;
}

/** 1件の履歴に対する，削除と動画の追加・削除を行う．処理中の状態とエラーを持つ． */
export function useHistoryItemActions({
  historyId,
  onHistoryDeleted,
  onVideoChanged,
}: UseHistoryItemActionsOptions): UseHistoryItemActionsResult {
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function run(action: () => Promise<void>): Promise<void> {
    setIsBusy(true);
    setErrorMessage(null);
    try {
      await action();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setIsBusy(false);
    }
  }

  return {
    isBusy,
    errorMessage,
    deleteHistory: () =>
      run(async () => {
        await requestHistoryDelete(historyId);
        onHistoryDeleted(historyId);
      }),
    uploadVideo: (file) =>
      run(async () => {
        const videoContentType = await requestVideoUpload({ historyId, file });
        onVideoChanged({ historyId, videoContentType });
      }),
    deleteVideo: () =>
      run(async () => {
        await requestVideoDelete(historyId);
        onVideoChanged({ historyId, videoContentType: null });
      }),
  };
}
