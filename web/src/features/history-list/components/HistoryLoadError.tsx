import { PageContainer } from '#/components/ui/PageContainer';
import { PageHeading } from '#/components/ui/PageHeading';

import { HistoryErrorMessage } from './HistoryErrorMessage';
import { HistoryNav } from './HistoryNav';

interface HistoryLoadErrorProps {
  error: unknown;
}

export function HistoryLoadError({ error }: HistoryLoadErrorProps) {
  return (
    <PageContainer>
      <PageHeading>履歴一覧</PageHeading>
      <HistoryNav />
      <HistoryErrorMessage message={error instanceof Error ? error.message : String(error)} />
    </PageContainer>
  );
}
