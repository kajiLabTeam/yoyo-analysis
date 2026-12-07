import * as v from 'valibot';

const nullableNumber = v.nullable(v.number());
const strings = v.array(v.string());

const historyItemSchema = v.pipe(
  v.object({
    id: v.string(),
    created_at: v.string(),
    user_name: v.string(),
    attempt: v.number(),
    trick: v.string(),
    total_score: v.number(),
    score: v.number(),
    loop_count: v.number(),
    stable_loop: nullableNumber,
    pro_distance_mean: nullableNumber,
    loop_mean_duration: nullableNumber,
    loop_std_duration: nullableNumber,
    snap_median: nullableNumber,
    snap_std: nullableNumber,
    type: v.string(),
    comments: v.object({ strengths: strings, weaknesses: strings, suggestions: strings }),
    video_content_type: v.nullable(v.string()),
  }),
  v.transform((item) => ({
    id: item.id,
    createdAt: item.created_at,
    userName: item.user_name,
    attempt: item.attempt,
    trick: item.trick,
    totalScore: item.total_score,
    score: item.score,
    loopCount: item.loop_count,
    stableLoop: item.stable_loop,
    proDistanceMean: item.pro_distance_mean,
    loopMeanDuration: item.loop_mean_duration,
    loopStdDuration: item.loop_std_duration,
    snapMedian: item.snap_median,
    snapStd: item.snap_std,
    type: item.type,
    comments: item.comments,
    videoContentType: item.video_content_type,
  })),
);

export const historyPageSchema = v.pipe(
  v.object({ items: v.array(historyItemSchema), next_cursor: v.nullable(v.string()) }),
  v.transform(({ items, next_cursor }) => ({ items, nextCursor: next_cursor })),
);
