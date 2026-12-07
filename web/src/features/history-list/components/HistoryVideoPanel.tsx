import { css } from '#/styled-system/css';

import { HistoryVideoPlayer } from './HistoryVideoPlayer';
import { HistoryVideoUploadField } from './HistoryVideoUploadField';

interface HistoryVideoPanelProps {
  historyId: string;
  hasVideo: boolean;
  isBusy: boolean;
  onVideoSelected: (file: File) => void;
  onVideoDeleted: () => void;
}

export function HistoryVideoPanel({
  historyId,
  hasVideo,
  isBusy,
  onVideoSelected,
  onVideoDeleted,
}: HistoryVideoPanelProps) {
  return (
    <div className={css({ marginTop: '20px' })}>
      {hasVideo ? (
        <HistoryVideoPlayer historyId={historyId} isBusy={isBusy} onVideoDeleted={onVideoDeleted} />
      ) : (
        <HistoryVideoUploadField isBusy={isBusy} onVideoSelected={onVideoSelected} />
      )}
    </div>
  );
}
