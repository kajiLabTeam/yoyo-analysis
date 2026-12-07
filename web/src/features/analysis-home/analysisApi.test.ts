import { describe, expect, it } from 'vitest';

import { createAnalysisRequestBody } from './analysisApi';
import type { SensorSample } from './types';

const SAMPLES: readonly SensorSample[] = [
  { t: 0, ax: 1, ay: 2, az: 3, gx: 4, gy: 5, gz: 6 },
  { t: 20, ax: 7, ay: 8, az: 9, gx: 10, gy: 11, gz: 12 },
];

describe('createAnalysisRequestBody', () => {
  it('サンプルを加速度と角速度に分ける', () => {
    const body = createAnalysisRequestBody({
      samples: SAMPLES,
      settings: { hand: 'right', trick: 'inside_loop', player: 'okada' },
    });

    expect(body.acc).toEqual([
      { t: 0, ax: 1, ay: 2, az: 3 },
      { t: 20, ax: 7, ay: 8, az: 9 },
    ]);
    expect(body.gyro).toEqual([
      { t: 0, gx: 4, gy: 5, gz: 6 },
      { t: 20, gx: 10, gy: 11, gz: 12 },
    ]);
  });

  it('設定をそのまま送る', () => {
    const body = createAnalysisRequestBody({
      samples: SAMPLES,
      settings: { hand: 'left', trick: 'outside_loop', player: 'kato' },
    });

    expect(body).toMatchObject({ hand: 'left', trick: 'outside_loop', player: 'kato' });
  });
});
