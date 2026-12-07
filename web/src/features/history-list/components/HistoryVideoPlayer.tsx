import { Button } from '#/components/ui/Button';
import { css } from '#/styled-system/css';

import { createVideoUrl } from '../historyApi';

interface HistoryVideoPlayerProps {
  historyId: string;
  isBusy: boolean;
  onVideoDeleted: () => void;
}

export function HistoryVideoPlayer({ historyId, isBusy, onVideoDeleted }: HistoryVideoPlayerProps) {
  function handleVideoDelete() {
    if (!window.confirm('動画を削除します．よろしいですか？')) return;
    onVideoDeleted();
  }

  return (
    <>
      <video
        controls
        preload='metadata'
        src={createVideoUrl(historyId)}
        className={css({ width: '100%', borderRadius: '10px', backgroundColor: '#000' })}
      />
      <Button variant='danger' disabled={isBusy} onClick={handleVideoDelete}>
        動画を削除
      </Button>
    </>
  );
}
