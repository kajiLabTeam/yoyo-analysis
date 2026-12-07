import type { HistoryItem } from './types';

// API 連携までの表示確認用のダミーデータ
export const SAMPLE_HISTORY: readonly HistoryItem[] = [
  {
    id: 2,
    timestamp: '2025-01-13 18:42:10',
    name: 'インサイド・ループ 2回目',
    totalScore: 78.4,
    detail: {
      score: 71.2,
      proDistanceMean: 12.3,
      loopCount: 14,
      stableLoop: 3,
      loopMeanDuration: 0.452,
      loopStdDuration: 0.081,
      snapMedian: 88.215,
      snapStd: 27.4,
      type: 'バランス型',
      comments: {
        strengths: ['ループ時間が安定しています'],
        weaknesses: ['手首を返す強さにばらつきがあります'],
        suggestions: ['一定のリズムで手首を返す練習をしましょう'],
      },
    },
  },
  {
    id: 1,
    timestamp: '2025-01-11 17:05:33',
    name: 'インサイド・ループ 1回目',
    totalScore: 64.0,
    detail: {
      score: 58.9,
      proDistanceMean: 18.7,
      loopCount: 9,
      stableLoop: 5,
      loopMeanDuration: 0.498,
      loopStdDuration: 0.109,
      snapMedian: 79.6,
      snapStd: 33.1,
      type: 'ゆっくり型',
      comments: {
        strengths: ['ループ数を安定して回せています'],
        weaknesses: ['ループ時間がプロより長めです'],
        suggestions: ['もう少しテンポを上げてみましょう'],
      },
    },
  },
];
