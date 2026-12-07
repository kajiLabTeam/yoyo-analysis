import { createSimulatedSample } from '../simulatedSignal';
import type { SimulatedSignal } from '../simulatedSignal';
import type { SensorSource } from './SensorSource';

const SAMPLE_INTERVAL_MILLISECONDS = 20;

/** 擬似サンプルを一定間隔で出すデータ元を作る．getSignal は出力のたびに呼ぶ． */
export function createSimulatedSource(getSignal: () => SimulatedSignal): SensorSource {
  let timerId: ReturnType<typeof setInterval> | null = null;

  function clear() {
    if (timerId !== null) clearInterval(timerId);
    timerId = null;
  }

  return {
    // 実機と違い接続の操作がないため，常に接続済みとして扱う
    isConnected: () => true,

    async start(onSamples) {
      clear();
      const startedAt = performance.now();
      timerId = setInterval(() => {
        const elapsedMilliseconds = performance.now() - startedAt;
        onSamples([createSimulatedSample({ elapsedMilliseconds, signal: getSignal() })]);
      }, SAMPLE_INTERVAL_MILLISECONDS);
    },

    async stop() {
      clear();
    },
  };
}
