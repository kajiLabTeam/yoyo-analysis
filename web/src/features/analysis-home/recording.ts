import type { SensorSample } from './types';

const ACCELERATION_URL = '/debug/acceleration.csv';
const GYROSCOPE_URL = '/debug/gyroscope.csv';
const MILLISECONDS_PER_SECOND = 1000;

interface ParseRecordingParams {
  accelerationCsv: string;
  gyroscopeCsv: string;
}

const MILLISECOND_STEP_THRESHOLD = 1;

function parseRows(csv: string): number[][] {
  return csv
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => line.trim().split(',').map(Number));
}

/** 時刻の平均間隔が 1 以上なら CSV の時刻はミリ秒，未満なら秒とみなして，ミリ秒に直す倍率を返す． */
function detectTimeScale(rows: readonly number[][]): number {
  const first = rows[0]?.[0];
  const last = rows[rows.length - 1]?.[0];
  if (first === undefined || last === undefined || rows.length < 2) return MILLISECONDS_PER_SECOND;
  const averageStep = (last - first) / (rows.length - 1);
  return averageStep >= MILLISECOND_STEP_THRESHOLD ? 1 : MILLISECONDS_PER_SECOND;
}

/** `time,x,y,z` 形式の加速度と角速度の CSV を，同じ行どうしで組にしたサンプルへ変換する．サンプルの時刻はミリ秒．CSV の時刻の単位（秒またはミリ秒）は，時刻の間隔から判別する． */
export function parseRecording({
  accelerationCsv,
  gyroscopeCsv,
}: ParseRecordingParams): SensorSample[] {
  const accelerationRows = parseRows(accelerationCsv);
  const gyroscopeRows = parseRows(gyroscopeCsv);
  const timeScale = detectTimeScale(accelerationRows);
  const length = Math.min(accelerationRows.length, gyroscopeRows.length);
  return Array.from({ length }, (_, index) => {
    const [time, ax, ay, az] = accelerationRows[index] ?? [];
    const [, gx, gy, gz] = gyroscopeRows[index] ?? [];
    return {
      t: Math.round((time ?? Number.NaN) * timeScale),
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

interface RecordingFiles {
  accelerationFile: File;
  gyroscopeFile: File;
}

/** ファイル名に `acc` を含むものを加速度，`gyro` を含むものを角速度として選ぶ．見つからないときは例外を投げる． */
export function pickRecordingFiles(files: readonly File[]): RecordingFiles {
  const accelerationFile = files.find((file) => /acc/i.test(file.name));
  const gyroscopeFile = files.find((file) => /gyro/i.test(file.name));
  if (!accelerationFile || !gyroscopeFile) {
    throw new Error(
      '加速度（ファイル名に acc を含む）と角速度（gyro を含む）の CSV を 2 つ選んでください．',
    );
  }
  return { accelerationFile, gyroscopeFile };
}

/** 選択された加速度・角速度の CSV ファイルをサンプルにする．使えるサンプルがないときは例外を投げる． */
export async function readRecordingFiles(files: readonly File[]): Promise<SensorSample[]> {
  const { accelerationFile, gyroscopeFile } = pickRecordingFiles(files);
  const samples = parseRecording({
    accelerationCsv: await accelerationFile.text(),
    gyroscopeCsv: await gyroscopeFile.text(),
  });
  if (samples.length < 2) throw new Error('CSV に使えるサンプルがありません．');
  return samples;
}
