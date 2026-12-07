import { describe, expect, it } from 'vitest';

import { parseRecording } from './recording';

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
