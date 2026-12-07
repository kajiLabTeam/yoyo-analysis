import type { SensorSample } from './types';

export const SERVICE_UUID = '88888888-4abd-ba0d-b7c6-ff0a00200021';
export const CONTROL_UUID = '88888888-4abd-ba0d-b7c6-ff0a00200022';
export const DATA_UUID = '88888888-4abd-ba0d-b7c6-ff0a00200023';

export const DEVICE_NAMES = [
  'ゆびせん1号',
  'ゆびせん2号',
  'ゆびせん3号',
  'ゆびせん4号',
  'ゆびせん5号',
  'ゆびせん6号',
  'ゆびせん7号',
] as const;

export const CONTROL_START = new Uint8Array([1]);
export const CONTROL_STOP = new Uint8Array([0]);

const SAMPLE_FIELD_COUNT = 7;

interface ParsedSensorText {
  samples: readonly SensorSample[];
  rest: string;
}

/** 通知で受け取った文字列を改行区切りの行にしてサンプルへ変換し，未完の末尾行を rest として返す．不正な行は読み飛ばす． */
export function parseSensorText(text: string): ParsedSensorText {
  const lines = text.split('\n');
  const rest = lines.pop() ?? '';
  const samples = lines.flatMap((line) => {
    const values = line.trim().split(',').map(Number);
    if (values.length !== SAMPLE_FIELD_COUNT || values.some(Number.isNaN)) return [];
    const [t, ax, ay, az, gx, gy, gz] = values;
    return [{ t, ax, ay, az, gx, gy, gz }];
  });
  return { samples, rest };
}
