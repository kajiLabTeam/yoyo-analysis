import * as v from 'valibot';
import { describe, expect, it } from 'vitest';

import { historyPageSchema } from './historySchema';

const ITEM = {
  id: 'a',
  created_at: '2026-01-01T00:00:00+00:00',
  user_name: '山田',
  attempt: 2,
  trick: 'inside_loop',
  total_score: 80,
  score: 70,
  loop_count: 5,
  stable_loop: null,
  pro_distance_mean: 1.5,
  loop_mean_duration: null,
  loop_std_duration: null,
  snap_median: null,
  snap_std: null,
  type: 'x',
  comments: { strengths: ['a'], weaknesses: [], suggestions: [] },
  video_content_type: 'video/mp4',
};

describe('historyPageSchema', () => {
  it('API のスネークケースの項目をキャメルケースに変換する', () => {
    const page = v.parse(historyPageSchema, { items: [ITEM], next_cursor: 'c' });

    expect(page.nextCursor).toBe('c');
    expect(page.items[0]).toMatchObject({
      userName: '山田',
      totalScore: 80,
      proDistanceMean: 1.5,
      videoContentType: 'video/mp4',
    });
  });

  it('必須の項目が欠けた応答を拒否する', () => {
    const { user_name: _userName, ...broken } = ITEM;

    expect(v.safeParse(historyPageSchema, { items: [broken], next_cursor: null }).success).toBe(
      false,
    );
  });
});
