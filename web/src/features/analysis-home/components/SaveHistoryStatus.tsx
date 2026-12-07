import { css } from '#/styled-system/css';

import type { HistorySaveState } from '../hooks/useHistorySave';
import { ErrorMessage } from './ErrorMessage';

interface SaveHistoryStatusProps {
  state: HistorySaveState;
}

export function SaveHistoryStatus({ state }: SaveHistoryStatusProps) {
  switch (state.status) {
    case 'idle':
      return null;
    case 'saving':
      return <p className={css({ marginTop: '12px', color: '#6b7280' })}>履歴に保存中…</p>;
    case 'saved':
      return <p className={css({ marginTop: '12px', color: '#15803d' })}>履歴に保存しました．</p>;
    case 'failed':
      return <ErrorMessage message={state.message} />;
  }
}
