import { describe, expect, it } from 'vitest';

import { createHistoryName } from './historyName';

describe('createHistoryName', () => {
  it('ユーザ名と回数から「ユーザ名 N回目」を作る', () => {
    expect(createHistoryName({ userName: '山田', attempt: 3 })).toBe('山田 3回目');
  });
});
