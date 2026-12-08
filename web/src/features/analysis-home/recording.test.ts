import { describe, expect, it } from 'vitest';

import { createSamplesCsv } from '#/features/sensor-csv';

import { parseRecording, pickRecordingFiles, readRecordingFiles } from './recording';

describe('parseRecording', () => {
  it('加速度と角速度を同じ行どうしで 1 つのサンプルにする', () => {
    const samples = parseRecording({
      accelerationCsv: 'time,x,y,z\n0,1,2,3\n0.011,4,5,6\n',
      gyroscopeCsv: 'time,x,y,z\n0,7,8,9\n0.011,10,11,12\n',
    });

    expect(samples[1]).toEqual({ t: 11, ax: 4, ay: 5, az: 6, gx: 10, gy: 11, gz: 12 });
  });

  it('秒の時刻をミリ秒にし，浮動小数の誤差を丸める', () => {
    const samples = parseRecording({
      accelerationCsv: 'time,x,y,z\n10.779,0,0,0\n',
      gyroscopeCsv: 'time,x,y,z\n10.779,0,0,0\n',
    });

    expect(samples[0]?.t).toBe(10779);
  });

  it('行数が違うときは，短いほうに合わせる', () => {
    const samples = parseRecording({
      accelerationCsv: 'time,x,y,z\n0,0,0,0\n1,0,0,0\n',
      gyroscopeCsv: 'time,x,y,z\n0,0,0,0\n',
    });

    expect(samples).toHaveLength(1);
  });

  it('数値でない行は読み飛ばす', () => {
    const samples = parseRecording({
      accelerationCsv: 'time,x,y,z\n0,a,0,0\n1,0,0,0\n',
      gyroscopeCsv: 'time,x,y,z\n0,0,0,0\n1,0,0,0\n',
    });

    expect(samples).toHaveLength(1);
  });
});

describe('parseRecording の時刻の単位', () => {
  it('時刻の間隔が 1 以上なら，ミリ秒としてそのまま使う', () => {
    const samples = parseRecording({
      accelerationCsv: 'time,x,y,z\n17,1,2,3\n27,4,5,6\n',
      gyroscopeCsv: 'time,x,y,z\n17,7,8,9\n27,10,11,12\n',
    });

    expect(samples.map((sample) => sample.t)).toEqual([17, 27]);
  });
});

describe('pickRecordingFiles', () => {
  it('ファイル名から加速度と角速度を選ぶ', () => {
    const gyroscopeFile = new File([''], '02_gyroscope.csv');
    const accelerationFile = new File([''], '01_acceleration.csv');

    expect(pickRecordingFiles([gyroscopeFile, accelerationFile])).toEqual({
      accelerationFile,
      gyroscopeFile,
    });
  });

  it('どちらかが見つからないときは例外を投げる', () => {
    expect(() => pickRecordingFiles([new File([''], 'data.csv')])).toThrow();
  });
});

describe('readRecordingFiles', () => {
  it('2 つのファイルからサンプルを作る', async () => {
    const samples = await readRecordingFiles([
      new File(['time,x,y,z\n0,1,2,3\n0.01,4,5,6\n'], 'acc.csv'),
      new File(['time,x,y,z\n0,7,8,9\n0.01,10,11,12\n'], 'gyro.csv'),
    ]);

    expect(samples[1]).toEqual({ t: 10, ax: 4, ay: 5, az: 6, gx: 10, gy: 11, gz: 12 });
  });

  it('使えるサンプルがないときは例外を投げる', async () => {
    await expect(
      readRecordingFiles([
        new File(['time,x,y,z\n'], 'acc.csv'),
        new File(['time,x,y,z\n'], 'gyro.csv'),
      ]),
    ).rejects.toThrow();
  });
});

describe('parseRecording と createSamplesCsv の往復', () => {
  it('保存した CSV を読み込むと元のサンプルに戻る', () => {
    const samples = [
      { t: 0, ax: 0.5, ay: -1.25, az: 3, gx: 4, gy: 5, gz: -6 },
      { t: 10, ax: 7, ay: 8, az: 9, gx: 10, gy: 11, gz: 12 },
    ];

    expect(parseRecording(createSamplesCsv(samples))).toEqual(samples);
  });
});
