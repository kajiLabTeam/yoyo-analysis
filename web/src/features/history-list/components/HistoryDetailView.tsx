import { css } from '#/styled-system/css';

import type { HistoryDetail } from '../types';
import { CommentList } from './CommentList';

interface HistoryDetailViewProps {
  detail: HistoryDetail;
}

export function HistoryDetailView({ detail }: HistoryDetailViewProps) {
  const rows = [
    ['類似度スコア', detail.score.toFixed(1)],
    ['プロとの平均距離', detail.proDistanceMean.toFixed(1)],
    ['ループ数', String(detail.loopCount)],
    ['安定開始ループ', `${detail.stableLoop}周目`],
    ['平均ループ時間', `${detail.loopMeanDuration.toFixed(3)} 秒`],
    ['ループ時間の標準偏差', `${detail.loopStdDuration.toFixed(3)} 秒`],
    ['手首を返す強さ（中央値）', detail.snapMedian.toFixed(3)],
    ['手首を返す強さ（ばらつき）', detail.snapStd.toFixed(3)],
  ] as const;

  return (
    <div className={css({ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #f3f4f6' })}>
      <h3 className={css({ fontSize: '18px', fontWeight: '700' })}>タイプ：{detail.type}</h3>
      <CommentList title='良い点' items={detail.comments.strengths} />
      <CommentList title='改善点' items={detail.comments.weaknesses} />
      <CommentList title='改善案' items={detail.comments.suggestions} />
      <dl
        className={css({
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '10px',
          marginTop: '24px',
          textAlign: 'left',
        })}
      >
        {rows.map(([label, value]) => (
          <div
            key={label}
            className={css({
              padding: '12px 14px',
              backgroundColor: '#f9fafb',
              borderRadius: '10px',
            })}
          >
            <dt className={css({ fontSize: '12px', color: '#6b7280' })}>{label}</dt>
            <dd className={css({ fontSize: '18px', fontWeight: '600' })}>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
