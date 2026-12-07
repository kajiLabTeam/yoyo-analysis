import { INITIAL_PLAYBACK_STATE, advancePlayback } from '../playback';
import type { PlaybackState } from '../playback';
import { createSimulatedSample } from '../simulatedSignal';
import type { SimulatedSignal } from '../simulatedSignal';
import type { SensorSample } from '../types';
import type { SensorSource } from './SensorSource';

const TICK_MILLISECONDS = 20;

interface CreateSimulatedSourceParams {
  getSignal: () => SimulatedSignal;
  loadRecording: () => Promise<SensorSample[]>;
}

/** 記録データの再生と，静止・衝撃の擬似サンプルを出すデータ元を作る．getSignal は出力のたびに呼ぶ． */
export function createSimulatedSource({
  getSignal,
  loadRecording,
}: CreateSimulatedSourceParams): SensorSource {
  let timerId: ReturnType<typeof setInterval> | null = null;
  let recording: SensorSample[] | null = null;

  function clear() {
    if (timerId !== null) clearInterval(timerId);
    timerId = null;
  }

  return {
    // 実機と違い接続の操作がないため，常に接続済みとして扱う
    isConnected: () => true,

    async start(onSamples) {
      clear();
      recording ??= await loadRecording();
      const loaded = recording;
      let state: PlaybackState = INITIAL_PLAYBACK_STATE;
      let lastTick = performance.now();
      timerId = setInterval(() => {
        const now = performance.now();
        const elapsedMilliseconds = now - lastTick;
        lastTick = now;
        const signal = getSignal();
        if (signal === 'swinging') {
          const { samples, state: nextState } = advancePlayback({
            recording: loaded,
            state,
            elapsedMilliseconds,
          });
          state = nextState;
          if (samples.length > 0) onSamples(samples);
          return;
        }
        // 静止・衝撃の間も，出力の時刻が増え続けるよう再生の時計を進める
        const outputTime = state.outputTime + elapsedMilliseconds;
        state = { ...state, outputTime };
        onSamples([createSimulatedSample({ elapsedMilliseconds: outputTime, signal })]);
      }, TICK_MILLISECONDS);
    },

    async stop() {
      clear();
    },
  };
}
