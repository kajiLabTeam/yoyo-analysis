import { CommentList } from '#/components/ui/CommentList';
import { MetricGrid } from '#/components/ui/MetricGrid';
import { css } from '#/styled-system/css';

import type { HistoryItem } from '../types';

interface HistoryDetailViewProps {
  item: HistoryItem;
}

/** 数値を小数 digits 桁の文字列にして unit を付ける．値がなければ "-" を返す． */
function formatNumber({
  value,
  digits,
  unit = '',
}: {
  value: number | null;
  digits: number;
  unit?: string;
}): string {
  return value === null ? '-' : `${value.toFixed(digits)}${unit}`;
}

export function HistoryDetailView({ item }: HistoryDetailViewProps) {
  const rows = [
    { label: '類似度スコア', value: formatNumber({ value: item.score, digits: 1 }) },
    { label: 'プロとの平均距離', value: formatNumber({ value: item.proDistanceMean, digits: 1 }) },
    { label: 'ループ数', value: String(item.loopCount) },
    {
      label: '安定開始ループ',
      value: formatNumber({ value: item.stableLoop, digits: 0, unit: '周目' }),
    },
    {
      label: '平均ループ時間',
      value: formatNumber({ value: item.loopMeanDuration, digits: 3, unit: ' 秒' }),
    },
    {
      label: 'ループ時間の標準偏差',
      value: formatNumber({ value: item.loopStdDuration, digits: 3, unit: ' 秒' }),
    },
    {
      label: '手首を返す強さ（中央値）',
      value: formatNumber({ value: item.snapMedian, digits: 3 }),
    },
    {
      label: '手首を返す強さ（ばらつき）',
      value: formatNumber({ value: item.snapStd, digits: 3 }),
    },
  ];

  return (
    <div className={css({ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #f3f4f6' })}>
      <h3 className={css({ fontSize: '18px', fontWeight: '700' })}>タイプ：{item.type}</h3>
      <CommentList title='良い点' items={item.comments.strengths} />
      <CommentList title='改善点' items={item.comments.weaknesses} />
      <CommentList title='改善案' items={item.comments.suggestions} />
      <div className={css({ marginTop: '24px' })}>
        <MetricGrid items={rows} />
      </div>
    </div>
  );
}
