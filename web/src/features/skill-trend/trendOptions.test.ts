import { describe, expect, it } from 'vitest';

import type { HistoryItem } from '#/features/history-list';

import { createTrendSeries } from './trendOptions';

function createItem(overrides: Partial<HistoryItem>): HistoryItem {
  return {
    id: 'id',
    createdAt: '2026-01-01T00:00:00+00:00',
    userName: '山田',
    attempt: 1,
    trick: 'inside_loop',
    totalScore: 50,
    score: 60,
    loopCount: 5,
    stableLoop: null,
    proDistanceMean: null,
    loopMeanDuration: null,
    loopStdDuration: null,
    snapMedian: null,
    snapStd: null,
    type: 'x',
    comments: { strengths: [], weaknesses: [], suggestions: [] },
    videoContentType: null,
    ...overrides,
  };
}

describe('createTrendSeries', () => {
  it('回数の昇順に並べる', () => {
    const items = [
      createItem({ attempt: 2, totalScore: 70 }),
      createItem({ attempt: 1, totalScore: 50 }),
    ];

    const series = createTrendSeries({ items, metric: 'totalScore' });

    expect(series).toEqual([
      {
        name: '山田（inside_loop）',
        points: [
          [1, 50],
          [2, 70],
        ],
      },
    ]);
  });

  it('ユーザ名と技の組ごとに系列を分ける', () => {
    const items = [
      createItem({ userName: '山田' }),
      createItem({ userName: '佐藤' }),
      createItem({ trick: 'outside_loop' }),
    ];

    const series = createTrendSeries({ items, metric: 'totalScore' });

    expect(series.map((entry) => entry.name)).toEqual([
      '山田（inside_loop）',
      '佐藤（inside_loop）',
      '山田（outside_loop）',
    ]);
  });

  it('指標の値が null の履歴を除き，点が残らない系列も除く', () => {
    const items = [
      createItem({ attempt: 1, snapMedian: null }),
      createItem({ attempt: 2, snapMedian: 0.4 }),
      createItem({ userName: '佐藤', snapMedian: null }),
    ];

    const series = createTrendSeries({ items, metric: 'snapMedian' });

    expect(series).toEqual([{ name: '山田（inside_loop）', points: [[2, 0.4]] }]);
  });
});
