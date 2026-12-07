import type { SensorSample } from '../types';

/** センサーのデータ元．実機（Bluetooth）と擬似データで差し替える． */
export interface SensorSource {
  /** 接続済みで，再接続の操作が要らないか． */
  isConnected: () => boolean;
  /** 計測を始め，届いたサンプルを onSamples に渡す．失敗時は例外を投げる． */
  start: (onSamples: (samples: readonly SensorSample[]) => void) => Promise<void>;
  /** 計測を止める．接続は保つ． */
  stop: () => Promise<void>;
}
