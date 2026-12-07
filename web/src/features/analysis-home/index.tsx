import { PageContainer } from '#/components/ui/PageContainer';

import { ActionButtons } from './components/ActionButtons';
import { AppTitle } from './components/AppTitle';
import { DemoVideo } from './components/DemoVideo';
import { ErrorMessage } from './components/ErrorMessage';
import { SensingStatus } from './components/SensingStatus';
import { SettingsForm } from './components/SettingsForm';
import { useSensor } from './hooks/useSensor';

export function AnalysisHome() {
  const { status, errorMessage, sampleCount, latestSample, start, stop, cancel, restart } =
    useSensor();
  const isSensing = status === 'sensing';
  const hasSensed = isSensing || status === 'stopped';

  return (
    <PageContainer>
      <AppTitle />
      {!hasSensed && <SettingsForm />}
      {hasSensed && (
        <SensingStatus
          isSensing={isSensing}
          sampleCount={sampleCount}
          latestSample={latestSample}
        />
      )}
      {errorMessage && <ErrorMessage message={errorMessage} />}
      <ActionButtons
        status={status}
        onSensingStarted={start}
        onSensingStopped={stop}
        onSensingCancelled={cancel}
        onSensingRestarted={restart}
      />
      {!hasSensed && <DemoVideo />}
    </PageContainer>
  );
}
