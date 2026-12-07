import type { EChartsCoreOption } from 'echarts/core';

import type { AnalysisResult } from './analysisSchema';

// matplotlib の coolwarm に近い配色
const COOLWARM = ['#3b4cc0', '#dddddd', '#b40426'];

function createIndexLabels(count: number): string[] {
  return Array.from({ length: count }, (_, index) => String(index + 1));
}

/** レーダーチャートの設定を作る．各指標は 0〜5 の値． */
export function createRadarOption(radar: AnalysisResult['charts']['radar']): EChartsCoreOption {
  return {
    tooltip: {},
    radar: {
      indicator: radar.labels.map((name) => ({ name, max: 5 })),
      splitNumber: 5,
      radius: '65%',
    },
    series: [
      {
        type: 'radar',
        data: [{ value: radar.values, name: 'スコア' }],
        areaStyle: { opacity: 0.2 },
        lineStyle: { width: 2 },
      },
    ],
  };
}

/** ジャイロ波形に，検出したピーク・谷とループ区間を重ねた折れ線グラフの設定を作る． */
export function createLoopPlotOption(
  loopPlot: AnalysisResult['charts']['loop_plot'],
): EChartsCoreOption {
  const { time, gyro, peaks, valleys, loops, axis } = loopPlot;
  const toPoints = (indexes: readonly number[]) =>
    indexes.map((index) => [time[index], gyro[index]]);
  return {
    animation: false,
    tooltip: { trigger: 'axis' },
    legend: { top: 0 },
    grid: { top: 40, right: 24, bottom: 48, left: 56 },
    xAxis: { type: 'value', name: '時間 (秒)', nameLocation: 'middle', nameGap: 28 },
    yAxis: { type: 'value', scale: true, name: axis },
    series: [
      {
        name: '角速度',
        type: 'line',
        showSymbol: false,
        lineStyle: { width: 2, color: '#f97316' },
        itemStyle: { color: '#f97316' },
        data: time.map((t, index) => [t, gyro[index]]),
        markArea: {
          silent: true,
          itemStyle: { color: 'rgba(220, 38, 38, 0.15)' },
          data: loops.map(([start, end]) => [{ xAxis: time[start] }, { xAxis: time[end] }]),
        },
      },
      {
        name: 'ピーク',
        type: 'scatter',
        symbolSize: 9,
        itemStyle: { color: '#16a34a' },
        data: toPoints(peaks),
      },
      {
        name: '谷',
        type: 'scatter',
        symbolSize: 9,
        itemStyle: { color: '#dc2626' },
        data: toPoints(valleys),
      },
    ],
  };
}

/** ループ同士の距離行列のヒートマップの設定を作る．値が小さいほど似ている． */
export function createSelfHeatmapOption(matrix: readonly (readonly number[])[]): EChartsCoreOption {
  const labels = createIndexLabels(matrix.length);
  const values = matrix.flat();
  return {
    tooltip: { position: 'top' },
    grid: { top: 16, right: 24, bottom: 72, left: 48 },
    xAxis: { type: 'category', data: labels, splitArea: { show: true } },
    yAxis: { type: 'category', data: labels, inverse: true, splitArea: { show: true } },
    visualMap: {
      min: Math.min(...values),
      max: Math.max(...values),
      calculable: false,
      orient: 'horizontal',
      left: 'center',
      bottom: 8,
      inRange: { color: COOLWARM },
    },
    series: [
      {
        type: 'heatmap',
        data: matrix.flatMap((row, y) => row.map((value, x) => [x, y, value])),
        label: {
          show: matrix.length <= 12,
          formatter: ({ value }: { value: number[] }) => value[2].toFixed(1),
        },
      },
    ],
  };
}

/** ループごとのプロとの距離を 1 行で表すヒートマップの設定を作る．値が小さいほどプロに近い． */
export function createProHeatmapOption(values: readonly number[]): EChartsCoreOption {
  return {
    tooltip: { position: 'top' },
    grid: { top: 8, right: 24, bottom: 72, left: 24 },
    xAxis: { type: 'category', data: createIndexLabels(values.length), splitArea: { show: true } },
    yAxis: { type: 'category', data: [''], show: false },
    visualMap: {
      min: Math.min(...values),
      max: Math.max(...values),
      calculable: false,
      orient: 'horizontal',
      left: 'center',
      bottom: 8,
      inRange: { color: COOLWARM },
    },
    series: [
      {
        type: 'heatmap',
        data: values.map((value, index) => [index, 0, value]),
        label: {
          show: values.length <= 20,
          formatter: ({ value }: { value: number[] }) => value[2].toFixed(1),
        },
      },
    ],
  };
}
