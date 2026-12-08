import { createSamplesCsv } from './samplesCsv';
import type { CsvSample } from './samplesCsv';

// 「CSVから解析」が読み込める最小のサンプル数
const MIN_SAMPLE_COUNT = 2;
const REVOKE_DELAY_MILLISECONDS = 1000;

interface DownloadSamplesCsvParams {
  samples: readonly CsvSample[];
  /** ダウンロードするファイル名の先頭部分．拡張子は含めない */
  baseName: string;
}

/** テキストを，指定したファイル名の CSV としてブラウザにダウンロードさせる． */
function downloadText({ text, fileName }: { text: string; fileName: string }) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  // 直後に解放すると，ブラウザがダウンロードを始める前に URL が無効になるおそれがある
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MILLISECONDS);
}

/** サンプルを加速度と角速度の 2 つの CSV としてダウンロードする．ファイル名には加速度・角速度の判別に使う `acc`・`gyro` を含める．サンプルが 2 件未満のときは，読み込めない CSV になるため例外を投げる． */
export function downloadSamplesCsv({ samples, baseName }: DownloadSamplesCsvParams): void {
  if (samples.length < MIN_SAMPLE_COUNT) {
    throw new Error('センシングデータが少なすぎるため，CSV を保存できません．');
  }
  const { accelerationCsv, gyroscopeCsv } = createSamplesCsv(samples);
  downloadText({ text: accelerationCsv, fileName: `${baseName}_acc.csv` });
  downloadText({ text: gyroscopeCsv, fileName: `${baseName}_gyro.csv` });
}
