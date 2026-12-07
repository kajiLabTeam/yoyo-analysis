import { describe, expect, it } from 'vitest';

import { parseSensorText } from './sensorProtocol';

describe('parseSensorText', () => {
  it('7 値のカンマ区切りの行をサンプルに変換する', () => {
    const result = parseSensorText('100,1,2,3,4,5,6\n');

    expect(result.samples).toEqual([{ t: 100, ax: 1, ay: 2, az: 3, gx: 4, gy: 5, gz: 6 }]);
    expect(result.rest).toBe('');
  });

  it('改行で終わっていない末尾の行は rest として持ち越す', () => {
    const result = parseSensorText('100,1,2,3,4,5,6\n200,1,2');

    expect(result.samples).toHaveLength(1);
    expect(result.rest).toBe('200,1,2');
  });

  it('値の数が 7 でない行は読み飛ばす', () => {
    const result = parseSensorText('1,2,3\n100,1,2,3,4,5,6\n');

    expect(result.samples).toHaveLength(1);
  });

  it('数値でない値を含む行は読み飛ばす', () => {
    const result = parseSensorText('100,a,2,3,4,5,6\n');

    expect(result.samples).toEqual([]);
  });

  it('負の値と小数を扱える', () => {
    const result = parseSensorText('100,-1.5,2,3,4,5,-6.25\n');

    expect(result.samples[0]).toEqual({ t: 100, ax: -1.5, ay: 2, az: 3, gx: 4, gy: 5, gz: -6.25 });
  });

  it('前回の rest を連結すると，分割された行を復元できる', () => {
    const first = parseSensorText('100,1,2,3');
    const second = parseSensorText(`${first.rest},4,5,6\n`);

    expect(second.samples).toHaveLength(1);
  });
});
