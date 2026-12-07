import type { SensorSample } from './types';

/** この加速度の大きさを超えると，投げ損ねなどの衝撃とみなす． */
export const RESTART_NORM_THRESHOLD = 210;
/** この加速度の大きさを下回る間は，手の動きが止まっているとみなす． */
export const STOP_NORM_THRESHOLD = 12;
/** 開始直後は静止していることがあるため，自動終了を判定しない秒数． */
export const STOP_GRACE_SECONDS = 5;
/** 手の動きが止まり続けたら自動終了する秒数． */
export const STOP_NO_MOTION_SECONDS = 3;

export type AutoModeAction = 'none' | 'restart' | 'stop';

export interface AutoModeState {
  lastTimestamp: number | null;
  noMotionSeconds: number;
}

export const INITIAL_AUTO_MODE_STATE: AutoModeState = {
  lastTimestamp: null,
  noMotionSeconds: 0,
};

interface EvaluateAutoModeParams {
  sample: SensorSample;
  state: AutoModeState;
  elapsedSeconds: number;
  isRestartEnabled: boolean;
  isStopEnabled: boolean;
}

interface EvaluateAutoModeResult {
  action: AutoModeAction;
  state: AutoModeState;
}

/** 1 サンプルから，自動やり直し・自動終了のどちらを実行するかと，次の判定状態を返す．サンプルの時刻 t はミリ秒． */
export function evaluateAutoMode({
  sample,
  state,
  elapsedSeconds,
  isRestartEnabled,
  isStopEnabled,
}: EvaluateAutoModeParams): EvaluateAutoModeResult {
  const norm = Math.hypot(sample.ax, sample.ay, sample.az);
  const deltaSeconds = state.lastTimestamp === null ? 0 : (sample.t - state.lastTimestamp) / 1000;
  const lastTimestamp = sample.t;

  if (isRestartEnabled && norm > RESTART_NORM_THRESHOLD) {
    return { action: 'restart', state: { lastTimestamp, noMotionSeconds: 0 } };
  }

  const isStill =
    isStopEnabled && elapsedSeconds > STOP_GRACE_SECONDS && norm < STOP_NORM_THRESHOLD;
  if (!isStill) {
    return { action: 'none', state: { lastTimestamp, noMotionSeconds: 0 } };
  }

  const noMotionSeconds = state.noMotionSeconds + deltaSeconds;
  const action = noMotionSeconds >= STOP_NO_MOTION_SECONDS ? 'stop' : 'none';
  return { action, state: { lastTimestamp, noMotionSeconds } };
}
