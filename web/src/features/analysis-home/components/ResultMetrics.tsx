import { MetricGrid } from '#/components/ui/MetricGrid';

import type { AnalysisResult } from '../analysisSchema';
import { formatMetric } from '../formatMetric';

interface ResultMetricsProps {
  result: AnalysisResult;
}

export function ResultMetrics({ result }: ResultMetricsProps) {
  return (
    <MetricGrid
      items={[
        { label: '類似度スコア', value: formatMetric({ value: result.score, digits: 1 }) },
        {
          label: 'プロとの平均距離',
          value: formatMetric({ value: result.pro_distance_mean, digits: 1 }),
        },
        { label: 'ループ数', value: String(result.loop_count) },
        {
          label: '安定開始ループ',
          value: formatMetric({ value: result.stable_loop, digits: 0, unit: '周目' }),
        },
        {
          label: '平均ループ時間',
          value: formatMetric({ value: result.loop_mean_duration, digits: 3, unit: ' 秒' }),
        },
        {
          label: 'ループ時間の標準偏差',
          value: formatMetric({ value: result.loop_std_duration, digits: 3, unit: ' 秒' }),
        },
        {
          label: '手首を返す強さ（中央値）',
          value: formatMetric({ value: result.snap_median, digits: 3 }),
        },
        {
          label: '手首を返す強さ（ばらつき）',
          value: formatMetric({ value: result.snap_std, digits: 3 }),
        },
      ]}
    />
  );
}
