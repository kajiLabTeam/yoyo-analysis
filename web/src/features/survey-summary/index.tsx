import { ButtonLink } from '#/components/ui/ButtonLink';
import { PageContainer } from '#/components/ui/PageContainer';
import { PageHeading } from '#/components/ui/PageHeading';

import { SurveySectionView } from './components/SurveySectionView';
import { SURVEY_SECTIONS } from './sections';

export function SurveySummary() {
  return (
    <PageContainer>
      <PageHeading>アンケート集計結果</PageHeading>
      <ButtonLink to='/history'>履歴一覧に戻る</ButtonLink>
      {SURVEY_SECTIONS.map((section) => (
        <SurveySectionView key={section.heading} section={section} />
      ))}
    </PageContainer>
  );
}
