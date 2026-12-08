import { describe, expect, it } from 'vitest';

import { createSamplesCsv } from './samplesCsv';

describe('createSamplesCsv', () => {
  it('加速度と角速度を time,x,y,z 形式の別々の CSV にする', () => {
    const samples = [
      { t: 0, ax: 1, ay: 2, az: 3, gx: 4, gy: 5, gz: 6 },
      { t: 10, ax: 7, ay: 8, az: 9, gx: 10, gy: 11, gz: 12 },
    ];

    const csv = createSamplesCsv(samples);

    expect(csv.accelerationCsv).toBe('time,x,y,z\n0,1,2,3\n10,7,8,9\n');
    expect(csv.gyroscopeCsv).toBe('time,x,y,z\n0,4,5,6\n10,10,11,12\n');
  });

  it('サンプルがないときはヘッダーだけの CSV にする', () => {
    const csv = createSamplesCsv([]);

    expect(csv.accelerationCsv).toBe('time,x,y,z\n');
    expect(csv.gyroscopeCsv).toBe('time,x,y,z\n');
  });
});
