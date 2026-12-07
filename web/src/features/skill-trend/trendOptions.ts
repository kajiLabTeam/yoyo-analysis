import type { EChartsCoreOption } from 'echarts/core';

import type { HistoryItem } from '#/features/history-list';

import type { MetricKey } from './metrics';

export interface TrendSeries {
  readonly name: string;
  /** [回数, 指標の値] を回数の昇順に並べたもの */
  readonly points: readonly (readonly [number, number])[];
}

interface CreateTrendSeriesParams {
  items: readonly HistoryItem[];
  metric: MetricKey;
}

function createSeriesName({ userName, trick }: HistoryItem): string {
  return `${userName}（${trick}）`;
}

/** 履歴を「ユーザ名と技」ごとにまとめ，回数ごとの指標の推移を作る．指標の値がない履歴は除く． */
export function createTrendSeries({ items, metric }: CreateTrendSeriesParams): TrendSeries[] {
  const names = [...new Set(items.map(createSeriesName))];
  return names
    .map((name) => ({
      name,
      points: items
        .filter((item) => createSeriesName(item) === name)
        .flatMap((item) => {
          const value = item[metric];
          return value === null ? [] : [[item.attempt, value] as const];
        })
        // flatMap が返した新しい配列なので，その場で並べ替えてよい
        .sort(([a], [b]) => a - b),
    }))
    .filter((series) => series.points.length > 0);
}

interface CreateTrendOptionParams extends CreateTrendSeriesParams {
  metricLabel: string;
}

/** 回数を横軸，指標を縦軸にした，ユーザごとの折れ線グラフの設定を作る． */
export function createTrendOption({
  items,
  metric,
  metricLabel,
}: CreateTrendOptionParams): EChartsCoreOption {
  return {
    tooltip: { trigger: 'axis' },
    legend: { top: 0 },
    grid: { top: 48, right: 24, bottom: 48, left: 64 },
    xAxis: { type: 'value', name: '回数', nameLocation: 'middle', nameGap: 28, minInterval: 1 },
    yAxis: { type: 'value', scale: true, name: metricLabel },
    series: createTrendSeries({ items, metric }).map((series) => ({
      name: series.name,
      type: 'line',
      data: series.points,
    })),
  };
}
