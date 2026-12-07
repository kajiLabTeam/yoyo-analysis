import { describe, expect, it } from 'vitest';

import { RESTART_NORM_THRESHOLD, STOP_NORM_THRESHOLD } from './autoMode';
import { createSimulatedSample } from './simulatedSignal';

function norm(sample: { ax: number; ay: number; az: number }): number {
  return Math.hypot(sample.ax, sample.ay, sample.az);
}

describe('createSimulatedSample', () => {
  it('静止は，自動終了の判定で静止とみなされる大きさになる', () => {
    const sample = createSimulatedSample({ elapsedMilliseconds: 1234, signal: 'still' });

    expect(norm(sample)).toBeLessThan(STOP_NORM_THRESHOLD);
  });

  it('衝撃は，自動やり直しの判定で衝撃とみなされる大きさになる', () => {
    const sample = createSimulatedSample({ elapsedMilliseconds: 1234, signal: 'impact' });

    expect(norm(sample)).toBeGreaterThan(RESTART_NORM_THRESHOLD);
  });

  it('動作は，静止にも衝撃にもならない大きさを保つ', () => {
    const norms = Array.from({ length: 200 }, (_, index) =>
      norm(createSimulatedSample({ elapsedMilliseconds: index * 20, signal: 'swinging' })),
    );

    expect(Math.max(...norms)).toBeLessThan(RESTART_NORM_THRESHOLD);
  });

  it('経過時間をそのままサンプルの時刻にする', () => {
    const sample = createSimulatedSample({ elapsedMilliseconds: 4200, signal: 'still' });

    expect(sample.t).toBe(4200);
  });
});
