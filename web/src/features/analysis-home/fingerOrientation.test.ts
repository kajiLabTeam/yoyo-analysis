import { Quaternion } from 'three';
import { describe, expect, it } from 'vitest';

import { calculateModelQuaternion } from './fingerOrientation';

describe('calculateModelQuaternion', () => {
  it('基準と同じ姿勢なら，モデルの向きの補正だけになる', () => {
    const same = calculateModelQuaternion([1, 0, 0, 0], [1, 0, 0, 0]);
    const rotated = calculateModelQuaternion([0.5, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]);

    expect(rotated.angleTo(same)).toBeCloseTo(0);
  });

  it('単位クォータニオンを返す', () => {
    const result: Quaternion = calculateModelQuaternion([0.9, 0.1, 0.2, 0.3], [1, 0, 0, 0]);

    expect(result.length()).toBeCloseTo(1, 1);
  });
});
