import { CommentList } from '#/components/ui/CommentList';
import { MetricGrid } from '#/components/ui/MetricGrid';
import { css } from '#/styled-system/css';

import type { HistoryDetail } from '../types';

interface HistoryDetailViewProps {
  detail: HistoryDetail;
}

export function HistoryDetailView({ detail }: HistoryDetailViewProps) {
  const rows = [
    { label: '類似度スコア', value: detail.score.toFixed(1) },
    { label: 'プロとの平均距離', value: detail.proDistanceMean.toFixed(1) },
    { label: 'ループ数', value: String(detail.loopCount) },
    { label: '安定開始ループ', value: `${detail.stableLoop}周目` },
    { label: '平均ループ時間', value: `${detail.loopMeanDuration.toFixed(3)} 秒` },
    { label: 'ループ時間の標準偏差', value: `${detail.loopStdDuration.toFixed(3)} 秒` },
    { label: '手首を返す強さ（中央値）', value: detail.snapMedian.toFixed(3) },
    { label: '手首を返す強さ（ばらつき）', value: detail.snapStd.toFixed(3) },
  ];

  return (
    <div className={css({ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #f3f4f6' })}>
      <h3 className={css({ fontSize: '18px', fontWeight: '700' })}>タイプ：{detail.type}</h3>
      <CommentList title='良い点' items={detail.comments.strengths} />
      <CommentList title='改善点' items={detail.comments.weaknesses} />
      <CommentList title='改善案' items={detail.comments.suggestions} />
      <div className={css({ marginTop: '24px' })}>
        <MetricGrid items={rows} />
      </div>
    </div>
  );
}
