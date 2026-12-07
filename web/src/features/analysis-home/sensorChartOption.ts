import type { SensorSample } from './types';

export type SensorValueKey = 'ax' | 'ay' | 'az' | 'gx' | 'gy' | 'gz';

export interface SensorChartSeries {
  key: SensorValueKey;
  color: string;
}

export const ACCELERATION_SERIES: readonly SensorChartSeries[] = [
  { key: 'ax', color: '#2563eb' },
  { key: 'ay', color: '#0ea5e9' },
  { key: 'az', color: '#1e3a8a' },
];

export const ANGULAR_VELOCITY_SERIES: readonly SensorChartSeries[] = [
  { key: 'gx', color: '#dc2626' },
  { key: 'gy', color: '#f97316' },
  { key: 'gz', color: '#7f1d1d' },
];

interface SensorChartLine {
  name: SensorValueKey;
  type: 'line';
  showSymbol: boolean;
  lineStyle: { width: number; color: string };
  itemStyle: { color: string };
  data: (readonly [number, number])[];
}

export interface SensorChartOption {
  animation: boolean;
  series: SensorChartLine[];
  [option: string]: unknown;
}

interface CreateSensorChartOptionParams {
  title: string;
  samples: readonly SensorSample[];
  series: readonly SensorChartSeries[];
}

/** 直近のサンプルから，リアルタイム表示用の折れ線グラフの設定を作る．横軸はサンプルの時刻． */
export function createSensorChartOption({
  title,
  samples,
  series,
}: CreateSensorChartOptionParams): SensorChartOption {
  return {
    // 高頻度で更新するため，アニメーションを切る
    animation: false,
    title: { text: title, left: 'center', textStyle: { fontSize: 16, fontWeight: 600 } },
    legend: { top: 4, right: 8, icon: 'roundRect' },
    grid: { top: 48, right: 16, bottom: 16, left: 48 },
    xAxis: { type: 'value', show: false, min: 'dataMin', max: 'dataMax' },
    yAxis: { type: 'value', scale: true, splitLine: { lineStyle: { color: '#f3f4f6' } } },
    series: series.map(({ key, color }) => ({
      name: key,
      type: 'line',
      showSymbol: false,
      lineStyle: { width: 2, color },
      itemStyle: { color },
      data: samples.map((sample) => [sample.t, sample[key]] as const),
    })),
  };
}
