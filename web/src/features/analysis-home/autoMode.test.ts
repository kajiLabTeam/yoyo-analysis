import { describe, expect, it } from 'vitest';

import { INITIAL_AUTO_MODE_STATE, evaluateAutoMode } from './autoMode';
import type { AutoModeState } from './autoMode';
import type { SensorSample } from './types';

function createSample(overrides: Partial<SensorSample>): SensorSample {
  return { t: 0, ax: 0, ay: 0, az: 0, gx: 0, gy: 0, gz: 0, ...overrides };
}

const ENABLED = { isRestartEnabled: true, isStopEnabled: true };

describe('evaluateAutoMode', () => {
  it('加速度の大きさがしきい値を超えると，やり直しを返す', () => {
    const result = evaluateAutoMode({
      sample: createSample({ ax: 200, ay: 100 }),
      state: INITIAL_AUTO_MODE_STATE,
      elapsedSeconds: 1,
      ...ENABLED,
    });

    expect(result.action).toBe('restart');
  });

  it('自動やり直しが無効なら，衝撃があっても何もしない', () => {
    const result = evaluateAutoMode({
      sample: createSample({ ax: 300 }),
      state: INITIAL_AUTO_MODE_STATE,
      elapsedSeconds: 1,
      isRestartEnabled: false,
      isStopEnabled: true,
    });

    expect(result.action).toBe('none');
  });

  it('加速度の大きさがしきい値ちょうどなら，やり直しにしない', () => {
    const result = evaluateAutoMode({
      sample: createSample({ ax: 210 }),
      state: INITIAL_AUTO_MODE_STATE,
      elapsedSeconds: 1,
      ...ENABLED,
    });

    expect(result.action).toBe('none');
  });

  it('開始から 5 秒以内は，静止していても終了しない', () => {
    const state: AutoModeState = { lastTimestamp: 0, noMotionSeconds: 10 };
    const result = evaluateAutoMode({
      sample: createSample({ t: 1000 }),
      state,
      elapsedSeconds: 5,
      ...ENABLED,
    });

    expect(result.action).toBe('none');
    expect(result.state.noMotionSeconds).toBe(0);
  });

  it('静止が 3 秒に達すると，終了を返す', () => {
    const state: AutoModeState = { lastTimestamp: 0, noMotionSeconds: 2.5 };
    const result = evaluateAutoMode({
      sample: createSample({ t: 500 }),
      state,
      elapsedSeconds: 10,
      ...ENABLED,
    });

    expect(result.action).toBe('stop');
  });

  it('静止が 3 秒未満の間は，静止時間を積み上げる', () => {
    const state: AutoModeState = { lastTimestamp: 0, noMotionSeconds: 1 };
    const result = evaluateAutoMode({
      sample: createSample({ t: 500 }),
      state,
      elapsedSeconds: 10,
      ...ENABLED,
    });

    expect(result.action).toBe('none');
    expect(result.state.noMotionSeconds).toBe(1.5);
  });

  it('動きがあると，静止時間をリセットする', () => {
    const state: AutoModeState = { lastTimestamp: 0, noMotionSeconds: 2 };
    const result = evaluateAutoMode({
      sample: createSample({ t: 500, ax: 50 }),
      state,
      elapsedSeconds: 10,
      ...ENABLED,
    });

    expect(result.action).toBe('none');
    expect(result.state.noMotionSeconds).toBe(0);
  });

  it('自動終了が無効なら，静止し続けても終了しない', () => {
    const state: AutoModeState = { lastTimestamp: 0, noMotionSeconds: 10 };
    const result = evaluateAutoMode({
      sample: createSample({ t: 500 }),
      state,
      elapsedSeconds: 10,
      isRestartEnabled: true,
      isStopEnabled: false,
    });

    expect(result.action).toBe('none');
  });

  it('最初のサンプルは時間差を 0 として扱う', () => {
    const result = evaluateAutoMode({
      sample: createSample({ t: 123456 }),
      state: INITIAL_AUTO_MODE_STATE,
      elapsedSeconds: 10,
      ...ENABLED,
    });

    expect(result.state.noMotionSeconds).toBe(0);
    expect(result.state.lastTimestamp).toBe(123456);
  });
});
