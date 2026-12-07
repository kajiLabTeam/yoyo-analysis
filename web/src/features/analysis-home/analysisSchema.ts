import * as v from 'valibot';

import { chartsSchema } from '#/features/analysis-charts';

const nullableNumber = v.nullable(v.number());

export const analysisResultSchema = v.object({
  charts: chartsSchema,
  // 時刻は loop_plot.time と同じ並びで，各要素は [w, x, y, z]
  quaternions: v.array(v.tuple([v.number(), v.number(), v.number(), v.number()])),
  total_score: v.number(),
  score: v.number(),
  loop_count: v.number(),
  stable_loop: nullableNumber,
  loop_mean_duration: nullableNumber,
  loop_std_duration: nullableNumber,
  snap_median: nullableNumber,
  snap_std: nullableNumber,
  pro_distance_mean: nullableNumber,
  type: v.string(),
  comments: v.object({
    strengths: v.array(v.string()),
    weaknesses: v.array(v.string()),
    suggestions: v.array(v.string()),
  }),
  // 解析 API が実際に評価した条件．履歴の技・利き手・プロはここから取る
  debug_pro_data: v.object({
    trick: v.string(),
    hand: v.string(),
    player: v.nullable(v.string()),
  }),
});

export type AnalysisResult = v.InferOutput<typeof analysisResultSchema>;
