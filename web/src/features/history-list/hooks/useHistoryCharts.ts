import { useState } from 'react';

import type { AnalysisCharts } from '#/features/analysis-charts';

import { fetchHistoryCharts } from '../historyApi';

export type HistoryChartsState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'loaded'; charts: AnalysisCharts }
  | { status: 'failed'; message: string };

export interface UseHistoryChartsResult {
  state: HistoryChartsState;
  load: () => Promise<void>;
}

/** 履歴 1 件のチャートを，`load` を呼んだときに取得して持つ．取得済み・取得中は再取得しない． */
export function useHistoryCharts(historyId: string): UseHistoryChartsResult {
  const [state, setState] = useState<HistoryChartsState>({ status: 'idle' });

  async function load(): Promise<void> {
    if (state.status === 'loading' || state.status === 'loaded') return;
    setState({ status: 'loading' });
    try {
      setState({ status: 'loaded', charts: await fetchHistoryCharts(historyId) });
    } catch (error) {
      setState({
        status: 'failed',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return { state, load };
}
