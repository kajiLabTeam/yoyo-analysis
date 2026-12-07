import { useState } from 'react';

import { ButtonLink } from '#/components/ui/ButtonLink';
import { PageContainer } from '#/components/ui/PageContainer';
import { PageHeading } from '#/components/ui/PageHeading';
import type { HistoryItem } from '#/features/history-list';

import { TrendChart } from './components/TrendChart';
import { TrendFilters } from './components/TrendFilters';
import type { MetricKey } from './metrics';

interface SkillTrendProps {
  items: readonly HistoryItem[];
  userNames: readonly string[];
}

export function SkillTrend({ items, userNames }: SkillTrendProps) {
  const [metric, setMetric] = useState<MetricKey>('totalScore');
  const [userName, setUserName] = useState('');
  const visibleItems = userName === '' ? items : items.filter((item) => item.userName === userName);

  return (
    <PageContainer>
      <PageHeading>📈 技能推移グラフ</PageHeading>
      <ButtonLink to='/history'>履歴に戻る</ButtonLink>
      <TrendFilters
        metric={metric}
        userNames={userNames}
        userName={userName}
        onMetricChanged={setMetric}
        onUserNameChanged={setUserName}
      />
      {visibleItems.length === 0 ? (
        <p>履歴はまだありません．</p>
      ) : (
        <TrendChart items={visibleItems} metric={metric} />
      )}
    </PageContainer>
  );
}
