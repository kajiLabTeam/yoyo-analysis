export const METRIC_OPTIONS = [
  { value: 'total_score', label: '総合評価' },
  { value: 'raw_self_distance', label: '自己類似度（距離）' },
  { value: 'pro_distance_mean', label: 'プロ類似度（距離）' },
  { value: 'loop_mean_duration', label: '平均ループ時間' },
  { value: 'loop_std_duration', label: 'ループばらつき' },
  { value: 'stable_loop', label: '安定開始ループ' },
  { value: 'snap_median', label: '手首を返す強さ' },
  { value: 'snap_std', label: '手首を返す強さのばらつき' },
] as const;
