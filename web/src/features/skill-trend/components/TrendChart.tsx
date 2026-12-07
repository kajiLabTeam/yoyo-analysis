import { Card } from '#/components/ui/Card';
import { Chart } from '#/components/ui/Chart';
import type { HistoryItem } from '#/features/history-list';

import { METRIC_OPTIONS } from '../metrics';
import type { MetricKey } from '../metrics';
import { createTrendOption } from '../trendOptions';

interface TrendChartProps {
  items: readonly HistoryItem[];
  metric: MetricKey;
}

export function TrendChart({ items, metric }: TrendChartProps) {
  const metricLabel = METRIC_OPTIONS.find((option) => option.value === metric)?.label ?? metric;
  return (
    <Card>
      <Chart option={createTrendOption({ items, metric, metricLabel })} height={480} />
    </Card>
  );
}
