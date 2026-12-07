import type { HistoryItem } from '#/features/history-list';

export const METRIC_OPTIONS = [
  { value: 'totalScore', label: '総合評価' },
  { value: 'score', label: '類似度スコア' },
  { value: 'proDistanceMean', label: 'プロ類似度（距離）' },
  { value: 'loopMeanDuration', label: '平均ループ時間' },
  { value: 'loopStdDuration', label: 'ループばらつき' },
  { value: 'stableLoop', label: '安定開始ループ' },
  { value: 'snapMedian', label: '手首を返す強さ' },
  { value: 'snapStd', label: '手首を返す強さのばらつき' },
] as const satisfies readonly { value: keyof HistoryItem; label: string }[];

export type MetricKey = (typeof METRIC_OPTIONS)[number]['value'];

/** 値が文字列で渡されたとき，指標として有効かを判定する． */
export function isMetricKey(value: string): value is MetricKey {
  return METRIC_OPTIONS.some((option) => option.value === value);
}
