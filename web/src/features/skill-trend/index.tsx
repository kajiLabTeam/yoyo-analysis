import { ChartPlaceholder } from '#/components/ui/ChartPlaceholder';
import { ButtonLink } from '#/components/ui/ButtonLink';
import { PageContainer } from '#/components/ui/PageContainer';
import { PageHeading } from '#/components/ui/PageHeading';

import { MetricSelect } from './components/MetricSelect';

export function SkillTrend() {
  return (
    <PageContainer>
      <PageHeading>📈 技能推移グラフ</PageHeading>
      <MetricSelect />
      <ButtonLink to='/history'>履歴に戻る</ButtonLink>
      <ChartPlaceholder height='60vh' />
    </PageContainer>
  );
}
