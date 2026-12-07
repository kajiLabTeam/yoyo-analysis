import { describe, expect, it } from 'vitest';

import { findFrameIndex } from './motionPlayback';

describe('findFrameIndex', () => {
  const times = [0, 0.5, 1, 2];

  it('時刻以下で最も遅いフレームを返す', () => {
    expect(findFrameIndex(times, 0.7)).toBe(1);
    expect(findFrameIndex(times, 1)).toBe(2);
  });

  it('先頭より前なら 0，末尾より後なら最後を返す', () => {
    expect(findFrameIndex(times, -1)).toBe(0);
    expect(findFrameIndex(times, 99)).toBe(3);
  });

  it('空なら -1 を返す', () => {
    expect(findFrameIndex([], 0)).toBe(-1);
  });
});
