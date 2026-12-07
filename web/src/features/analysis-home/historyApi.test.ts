import { describe, expect, it } from 'vitest';

import type { AnalysisResult } from './analysisSchema';
import { createHistoryRequestBody } from './historyApi';

const RESULT: AnalysisResult = {
  charts: {
    self_heatmap: { matrix: [[1]] },
    pro_heatmap: { values: [1] },
    loop_plot: { axis: 'gx', time: [0], gyro: [0], peaks: [], valleys: [], loops: [] },
    radar: { labels: ['a'], values: [1] },
  },
  quaternions: [[1, 0, 0, 0]],
  total_score: 80,
  score: 70,
  loop_count: 5,
  stable_loop: null,
  loop_mean_duration: null,
  loop_std_duration: null,
  snap_median: null,
  snap_std: null,
  pro_distance_mean: null,
  type: 'バランス型',
  comments: { strengths: [], weaknesses: [], suggestions: [] },
  debug_pro_data: { trick: 'inside_loop', hand: 'right', player: 'okada' },
};
const SAMPLES = [{ t: 0, ax: 1, ay: 2, az: 3, gx: 4, gy: 5, gz: 6 }];

describe('createHistoryRequestBody', () => {
  it('履歴に保存しない quaternions を結果から除く', () => {
    const body = createHistoryRequestBody({ result: RESULT, samples: SAMPLES, userName: '山田' });

    expect(body.result).not.toHaveProperty('quaternions');
    expect(body.result.debug_pro_data).toEqual(RESULT.debug_pro_data);
  });

  it('ユーザ名の前後の空白を除く', () => {
    const body = createHistoryRequestBody({ result: RESULT, samples: SAMPLES, userName: ' 山田 ' });

    expect(body.user_name).toBe('山田');
  });
});
