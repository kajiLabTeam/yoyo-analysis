import { describe, expect, it } from 'vitest';

import { formatMetric } from './formatMetric';

describe('formatMetric', () => {
  it('指定した小数桁数に丸める', () => {
    expect(formatMetric({ value: 0.45678, digits: 3 })).toBe('0.457');
  });

  it('単位を末尾に付ける', () => {
    expect(formatMetric({ value: 3, digits: 0, unit: '周目' })).toBe('3周目');
  });

  it('値がなければハイフンにする', () => {
    expect(formatMetric({ value: null, digits: 1, unit: '秒' })).toBe('-');
  });
});
