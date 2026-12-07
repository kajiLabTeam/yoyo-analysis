import { Button } from '#/components/ui/Button';

import { HistoryErrorMessage } from './HistoryErrorMessage';

interface HistoryLoadMoreProps {
  hasNextPage: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  onMoreRequested: () => void;
}

export function HistoryLoadMore({
  hasNextPage,
  isLoading,
  errorMessage,
  onMoreRequested,
}: HistoryLoadMoreProps) {
  return (
    <div>
      {hasNextPage && (
        <Button disabled={isLoading} onClick={onMoreRequested}>
          {isLoading ? '読み込み中…' : 'さらに読み込む'}
        </Button>
      )}
      {errorMessage && <HistoryErrorMessage message={errorMessage} />}
    </div>
  );
}
