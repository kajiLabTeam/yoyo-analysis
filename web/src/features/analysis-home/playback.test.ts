import { describe, expect, it } from 'vitest';

import { INITIAL_PLAYBACK_STATE, advancePlayback } from './playback';
import type { SensorSample } from './types';

function createSample(t: number): SensorSample {
  return { t, ax: t, ay: 0, az: 0, gx: 0, gy: 0, gz: 0 };
}

const RECORDING = [createSample(0), createSample(10), createSample(20)];

describe('advancePlayback', () => {
  it('経過時間に収まる間隔のサンプルだけを出力する', () => {
    const result = advancePlayback({
      recording: RECORDING,
      state: INITIAL_PLAYBACK_STATE,
      elapsedMilliseconds: 25,
    });

    expect(result.samples.map((sample) => sample.ax)).toEqual([0, 10]);
  });

  it('使い切れなかった時間を次回に持ち越す', () => {
    const first = advancePlayback({
      recording: RECORDING,
      state: INITIAL_PLAYBACK_STATE,
      elapsedMilliseconds: 25,
    });
    const second = advancePlayback({
      recording: RECORDING,
      state: first.state,
      elapsedMilliseconds: 5,
    });

    expect(second.samples.map((sample) => sample.ax)).toEqual([20]);
  });

  it('末尾に着いたら先頭へ戻り，出力の時刻は増え続ける', () => {
    const result = advancePlayback({
      recording: RECORDING,
      state: INITIAL_PLAYBACK_STATE,
      elapsedMilliseconds: 100,
    });
    const times = result.samples.map((sample) => sample.t);

    expect(result.samples.slice(0, 4).map((sample) => sample.ax)).toEqual([0, 10, 20, 0]);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(new Set(times).size).toBe(times.length);
  });

  it('サンプルが 1 つ以下の記録は何も出力しない', () => {
    const result = advancePlayback({
      recording: [createSample(0)],
      state: INITIAL_PLAYBACK_STATE,
      elapsedMilliseconds: 100,
    });

    expect(result.samples).toEqual([]);
  });
});
