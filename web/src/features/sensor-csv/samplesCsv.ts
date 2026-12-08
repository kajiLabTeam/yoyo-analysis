export interface CsvSample {
  readonly t: number;
  readonly ax: number;
  readonly ay: number;
  readonly az: number;
  readonly gx: number;
  readonly gy: number;
  readonly gz: number;
}

export interface SamplesCsv {
  readonly accelerationCsv: string;
  readonly gyroscopeCsv: string;
}

const HEADER = 'time,x,y,z';

/** 時刻と 3 軸の値の行を，ヘッダー付きの CSV 文字列にする． */
function createCsv(rows: readonly (readonly number[])[]): string {
  return `${[HEADER, ...rows.map((row) => row.join(','))].join('\n')}\n`;
}

/** サンプルを，「CSVから解析」で読み込める `time,x,y,z` 形式の加速度・角速度の CSV にする．時刻はミリ秒． */
export function createSamplesCsv(samples: readonly CsvSample[]): SamplesCsv {
  return {
    accelerationCsv: createCsv(samples.map(({ t, ax, ay, az }) => [t, ax, ay, az])),
    gyroscopeCsv: createCsv(samples.map(({ t, gx, gy, gz }) => [t, gx, gy, gz])),
  };
}
