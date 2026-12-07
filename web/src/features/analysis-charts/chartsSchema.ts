import * as v from 'valibot';

const numbers = v.array(v.number());

export const chartsSchema = v.object({
  self_heatmap: v.object({ matrix: v.array(numbers) }),
  pro_heatmap: v.object({ values: numbers }),
  loop_plot: v.object({
    axis: v.string(),
    time: numbers,
    gyro: numbers,
    peaks: numbers,
    valleys: numbers,
    loops: v.array(v.tuple([v.number(), v.number()])),
  }),
  radar: v.object({ labels: v.array(v.string()), values: numbers }),
});

export type AnalysisCharts = v.InferOutput<typeof chartsSchema>;
