import { useCallback, useRef, useState } from 'react';

import { requestAnalysis } from '../analysisApi';
import type { AnalysisResult } from '../analysisSchema';
import type { AnalysisSettings, SensorSample } from '../types';

export type AnalysisState =
  | { status: 'idle' }
  | { status: 'analyzing' }
  | { status: 'done'; result: AnalysisResult; samples: readonly SensorSample[] }
  | { status: 'failed'; message: string };

interface AnalyzeParams {
  samples: readonly SensorSample[];
  settings: AnalysisSettings;
}

export interface UseAnalysisResult {
  state: AnalysisState;
  analyze: (params: AnalyzeParams) => Promise<AnalysisResult | undefined>;
  fail: (message: string) => void;
  reset: () => void;
}

/** センサーのサンプルを解析 API に送り，結果の状態を持つ．`analyze` は解析結果を返し，失敗や古い解析の場合は `undefined` を返す． */
export function useAnalysis(): UseAnalysisResult {
  const [state, setState] = useState<AnalysisState>({ status: 'idle' });
  // 古い解析の応答が，新しい状態を上書きしないよう世代で区別する
  const generationRef = useRef(0);

  const analyze = useCallback(async (params: AnalyzeParams) => {
    generationRef.current += 1;
    const generation = generationRef.current;
    setState({ status: 'analyzing' });
    try {
      const result = await requestAnalysis(params);
      if (generation !== generationRef.current) return undefined;
      setState({ status: 'done', result, samples: params.samples });
      return result;
    } catch (error) {
      if (generation !== generationRef.current) return undefined;
      const message = error instanceof Error ? error.message : String(error);
      setState({ status: 'failed', message });
      return undefined;
    }
  }, []);

  const fail = useCallback((message: string) => {
    generationRef.current += 1;
    setState({ status: 'failed', message });
  }, []);

  const reset = useCallback(() => {
    generationRef.current += 1;
    setState({ status: 'idle' });
  }, []);

  return { state, analyze, fail, reset };
}
