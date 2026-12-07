import type { ChangeEvent } from 'react';

import { css } from '#/styled-system/css';

interface HistoryVideoUploadFieldProps {
  isBusy: boolean;
  onVideoSelected: (file: File) => void;
}

export function HistoryVideoUploadField({ isBusy, onVideoSelected }: HistoryVideoUploadFieldProps) {
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // 同じファイルを続けて選べるよう，選択を空に戻す
    event.target.value = '';
    if (file) onVideoSelected(file);
  }

  return (
    <label className={css({ fontSize: '14px', color: '#374151' })}>
      動画を追加（32 MiB まで）：
      <input type='file' accept='video/*' disabled={isBusy} onChange={handleFileChange} />
    </label>
  );
}
