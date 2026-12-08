import { useState } from 'react';

import { Button } from '#/components/ui/Button';
import { Card } from '#/components/ui/Card';
import { css } from '#/styled-system/css';

import { createHistoryName } from '../historyName';
import { useHistoryCharts } from '../hooks/useHistoryCharts';
import { useHistoryItemActions } from '../hooks/useHistoryItemActions';
import type { HistoryItem, VideoChange } from '../types';
import { HistoryChartsPanel } from './HistoryChartsPanel';
import { HistoryDetailView } from './HistoryDetailView';
import { HistoryVideoPanel } from './HistoryVideoPanel';
import { HistoryErrorMessage } from './HistoryErrorMessage';

interface HistoryItemCardProps {
  item: HistoryItem;
  onHistoryDeleted: (historyId: string) => void;
  onVideoChanged: (change: VideoChange) => void;
}

export function HistoryItemCard({ item, onHistoryDeleted, onVideoChanged }: HistoryItemCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  // 処理中の状態とエラーは履歴 1 件ごとに持つため，カード自身が hook を呼ぶ
  const { isBusy, errorMessage, deleteHistory, downloadSamples, uploadVideo, deleteVideo } =
    useHistoryItemActions({
      historyId: item.id,
      csvBaseName: createHistoryName(item),
      onHistoryDeleted,
      onVideoChanged,
    });

  const charts = useHistoryCharts(item.id);

  function handleDetailToggle() {
    if (!isOpen) charts.load();
    setIsOpen((current) => !current);
  }

  function handleHistoryDelete() {
    if (!window.confirm(`「${createHistoryName(item)}」を削除します．よろしいですか？`)) return;
    deleteHistory();
  }

  return (
    <Card>
      <p className={css({ fontSize: '13px', color: '#6b7280' })}>
        {new Date(item.createdAt).toLocaleString('ja-JP')}
      </p>
      <h2 className={css({ fontSize: '20px', fontWeight: '700', margin: '4px 0' })}>
        {createHistoryName(item)}
      </h2>
      <p className={css({ fontSize: '13px', color: '#6b7280' })}>{item.trick}</p>
      <p
        className={css({ fontSize: '18px', fontWeight: '600', color: '#111827', marginTop: '8px' })}
      >
        ⭐ 総合評価： {item.totalScore.toFixed(1)}点
      </p>
      <button
        type='button'
        onClick={handleDetailToggle}
        className={css({
          margin: '16px auto 0',
          padding: '8px 20px',
          fontSize: '14px',
          fontWeight: '600',
          color: '#2563eb',
          backgroundColor: '#eff6ff',
          borderRadius: '999px',
          cursor: 'pointer',
          transition: 'background-color 0.15s',
          '&:hover': { backgroundColor: '#dbeafe' },
        })}
      >
        {isOpen ? '▲ 閉じる' : '▼ 詳細を開く'}
      </button>
      {isOpen && (
        <>
          <HistoryDetailView item={item} />
          <HistoryChartsPanel state={charts.state} />
          <HistoryVideoPanel
            historyId={item.id}
            hasVideo={item.videoContentType !== null}
            isBusy={isBusy}
            onVideoSelected={uploadVideo}
            onVideoDeleted={deleteVideo}
          />
          <div className={css({ marginTop: '16px' })}>
            <Button disabled={isBusy} onClick={downloadSamples}>
              センシングデータをCSVで保存
            </Button>
            <Button variant='danger' disabled={isBusy} onClick={handleHistoryDelete}>
              この履歴を削除
            </Button>
          </div>
        </>
      )}
      {errorMessage && <HistoryErrorMessage message={errorMessage} />}
    </Card>
  );
}
