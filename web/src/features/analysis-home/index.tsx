import { PageContainer } from '#/components/ui/PageContainer';

import { ActionButtons } from './components/ActionButtons';
import { AppTitle } from './components/AppTitle';
import { DemoVideo } from './components/DemoVideo';
import { SettingsForm } from './components/SettingsForm';

export function AnalysisHome() {
  return (
    <PageContainer>
      <AppTitle />
      <SettingsForm />
      <ActionButtons />
      <DemoVideo />
    </PageContainer>
  );
}
