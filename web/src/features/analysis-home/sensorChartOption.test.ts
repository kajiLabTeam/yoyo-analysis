import { describe, expect, it } from 'vitest';

import { ACCELERATION_SERIES, createSensorChartOption } from './sensorChartOption';
import type { SensorSample } from './types';

const SAMPLES: readonly SensorSample[] = [
  { t: 0, ax: 1, ay: 2, az: 3, gx: 4, gy: 5, gz: 6 },
  { t: 20, ax: 7, ay: 8, az: 9, gx: 10, gy: 11, gz: 12 },
];

describe('createSensorChartOption', () => {
  it('指定した系列の数だけ折れ線を作る', () => {
    const option = createSensorChartOption({
      title: '加速度',
      samples: SAMPLES,
      series: ACCELERATION_SERIES,
    });

    expect(option.series).toHaveLength(3);
  });

  it('各点を [時刻, 値] にする', () => {
    const option = createSensorChartOption({
      title: '加速度',
      samples: SAMPLES,
      series: ACCELERATION_SERIES,
    });

    expect(option.series[0].data).toEqual([
      [0, 1],
      [20, 7],
    ]);
  });

  it('サンプルがなければ，データを空にする', () => {
    const option = createSensorChartOption({
      title: '加速度',
      samples: [],
      series: ACCELERATION_SERIES,
    });

    expect(option.series[0].data).toEqual([]);
  });
});
