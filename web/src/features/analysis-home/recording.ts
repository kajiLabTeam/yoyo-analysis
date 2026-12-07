import type { SensorSample } from './types';

const ACCELERATION_URL = '/debug/acceleration.csv';
const GYROSCOPE_URL = '/debug/gyroscope.csv';
const MILLISECONDS_PER_SECOND = 1000;

interface ParseRecordingParams {
  accelerationCsv: string;
  gyroscopeCsv: string;
}

function parseRows(csv: string): number[][] {
  return csv
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => line.trim().split(',').map(Number));
}

/** `time,x,y,z` 形式の加速度と角速度の CSV を，同じ行どうしで組にしたサンプルへ変換する．CSV の時刻は秒で，サンプルの時刻はミリ秒． */
export function parseRecording({
  accelerationCsv,
  gyroscopeCsv,
}: ParseRecordingParams): SensorSample[] {
  const accelerationRows = parseRows(accelerationCsv);
  const gyroscopeRows = parseRows(gyroscopeCsv);
  const length = Math.min(accelerationRows.length, gyroscopeRows.length);
  return Array.from({ length }, (_, index) => {
    const [seconds, ax, ay, az] = accelerationRows[index] ?? [];
    const [, gx, gy, gz] = gyroscopeRows[index] ?? [];
    return {
      t: Math.round((seconds ?? Number.NaN) * MILLISECONDS_PER_SECOND),
      ax: ax ?? Number.NaN,
      ay: ay ?? Number.NaN,
      az: az ?? Number.NaN,
      gx: gx ?? Number.NaN,
      gy: gy ?? Number.NaN,
      gz: gz ?? Number.NaN,
    };
  }).filter((sample) => Object.values(sample).every(Number.isFinite));
}

/** デバッグ用の記録データを取得してサンプルにする．取得に失敗したときや，使えるサンプルがないときは例外を投げる． */
export async function loadRecording(): Promise<SensorSample[]> {
  const [accelerationResponse, gyroscopeResponse] = await Promise.all([
    fetch(ACCELERATION_URL),
    fetch(GYROSCOPE_URL),
  ]);
  if (!accelerationResponse.ok || !gyroscopeResponse.ok) {
    throw new Error('デバッグ用の記録データを取得できませんでした．');
  }
  const samples = parseRecording({
    accelerationCsv: await accelerationResponse.text(),
    gyroscopeCsv: await gyroscopeResponse.text(),
  });
  if (samples.length < 2) throw new Error('デバッグ用の記録データにサンプルがありません．');
  return samples;
}
