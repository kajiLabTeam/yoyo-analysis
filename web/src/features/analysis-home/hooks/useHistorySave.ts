import { useState } from 'react';

import { requestHistorySave } from '../historyApi';
import type { AnalysisResult } from '../analysisSchema';
import type { SensorSample } from '../types';

export type HistorySaveState =
  | { status: 'idle' }
  | { status: 'saving' }
  | { status: 'saved' }
  | { status: 'failed'; message: string };

interface SaveParams {
  readonly result: AnalysisResult;
  readonly samples: readonly SensorSample[];
  readonly userName: string;
}

export interface UseHistorySaveResult {
  state: HistorySaveState;
  save: (params: SaveParams) => Promise<void>;
  reset: () => void;
}

/** 解析結果を履歴として保存し，保存の状態を持つ． */
export function useHistorySave(): UseHistorySaveResult {
  const [state, setState] = useState<HistorySaveState>({ status: 'idle' });

  async function save(params: SaveParams): Promise<void> {
    setState({ status: 'saving' });
    try {
      await requestHistorySave(params);
      setState({ status: 'saved' });
    } catch (error) {
      setState({
        status: 'failed',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  function reset() {
    setState({ status: 'idle' });
  }

  return { state, save, reset };
}
