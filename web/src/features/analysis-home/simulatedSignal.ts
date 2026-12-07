import type { SensorSample } from './types';

/** 擬似センサーが出す動き．静止は止まっている手，動作はヨーヨーを回している手，衝撃は投げ損ねなどの強い加速度． */
export type SimulatedSignal = 'still' | 'swinging' | 'impact';

const GRAVITY = 9.8;
const SWING_FREQUENCY_HZ = 2.3;
const IMPACT_ACCELERATION = 300;

interface CreateSimulatedSampleParams {
  elapsedMilliseconds: number;
  signal: SimulatedSignal;
}

/** 経過時間と動きから擬似サンプルを作る．乱数を使わず，同じ入力なら同じ値を返す． */
export function createSimulatedSample({
  elapsedMilliseconds,
  signal,
}: CreateSimulatedSampleParams): SensorSample {
  const phase = 2 * Math.PI * SWING_FREQUENCY_HZ * (elapsedMilliseconds / 1000);
  const t = elapsedMilliseconds;
  switch (signal) {
    case 'still':
      return { t, ax: 0, ay: 0, az: GRAVITY, gx: 0, gy: 0, gz: 0 };
    case 'swinging':
      return {
        t,
        ax: 40 * Math.sin(phase),
        ay: 30 * Math.cos(phase),
        az: GRAVITY + 20 * Math.sin(2 * phase),
        gx: 200 * Math.sin(phase),
        gy: 150 * Math.cos(phase),
        gz: 100 * Math.sin(2 * phase),
      };
    case 'impact':
      return { t, ax: IMPACT_ACCELERATION, ay: 0, az: GRAVITY, gx: 0, gy: 0, gz: 0 };
  }
}
