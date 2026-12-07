import type { SensorSample } from './types';

/** 擬似センサーが出す動き．動作は記録データの再生，静止は止まっている手，衝撃は投げ損ねなどの強い加速度． */
export type SimulatedSignal = 'swinging' | 'still' | 'impact';

/** 記録データを使わず，その場で作る擬似サンプルの動き． */
export type SyntheticSignal = Exclude<SimulatedSignal, 'swinging'>;

const GRAVITY = 9.8;
const IMPACT_ACCELERATION = 300;

interface CreateSimulatedSampleParams {
  elapsedMilliseconds: number;
  signal: SyntheticSignal;
}

/** 経過時間と動きから擬似サンプルを作る．乱数を使わず，同じ入力なら同じ値を返す． */
export function createSimulatedSample({
  elapsedMilliseconds,
  signal,
}: CreateSimulatedSampleParams): SensorSample {
  const t = elapsedMilliseconds;
  switch (signal) {
    case 'still':
      return { t, ax: 0, ay: 0, az: GRAVITY, gx: 0, gy: 0, gz: 0 };
    case 'impact':
      return { t, ax: IMPACT_ACCELERATION, ay: 0, az: GRAVITY, gx: 0, gy: 0, gz: 0 };
  }
}
