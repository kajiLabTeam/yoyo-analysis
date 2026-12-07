import { useState } from 'react';

import { Card } from '#/components/ui/Card';
import { css } from '#/styled-system/css';

import type { HistoryItem } from '../types';
import { HistoryDetailView } from './HistoryDetailView';

interface HistoryItemCardProps {
  item: HistoryItem;
}

export function HistoryItemCard({ item }: HistoryItemCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  function handleDetailToggle() {
    setIsOpen((current) => !current);
  }

  return (
    <Card>
      <p className={css({ fontSize: '13px', color: '#6b7280' })}>{item.timestamp}</p>
      <h2 className={css({ fontSize: '20px', fontWeight: '700', margin: '4px 0' })}>{item.name}</h2>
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
      {isOpen && <HistoryDetailView detail={item.detail} />}
    </Card>
  );
}
