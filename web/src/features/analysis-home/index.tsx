import { useState } from 'react';

import { PageContainer } from '#/components/ui/PageContainer';

import { ActionButtons } from './components/ActionButtons';
import { AppTitle } from './components/AppTitle';
import { DebugPanel } from './components/DebugPanel';
import { DemoVideo } from './components/DemoVideo';
import { ErrorMessage } from './components/ErrorMessage';
import { NoticeToast } from './components/NoticeToast';
import { SensingCharts } from './components/SensingCharts';
import { SensingStatus } from './components/SensingStatus';
import { SettingsForm } from './components/SettingsForm';
import { useSensor } from './hooks/useSensor';

export function AnalysisHome() {
  const [isAutoRestartEnabled, setIsAutoRestartEnabled] = useState(true);
  const [isAutoStopEnabled, setIsAutoStopEnabled] = useState(true);
  const [isDebugMode, setIsDebugMode] = useState(false);
  const {
    status,
    notice,
    errorMessage,
    sampleCount,
    recentSamples,
    debugMotion,
    start,
    stop,
    cancel,
    restart,
    changeDebugMotion,
    triggerDebugImpact,
  } = useSensor({ isAutoRestartEnabled, isAutoStopEnabled, isDebugMode });
  const isSensing = status === 'sensing';
  const hasSensed = isSensing || status === 'stopped';

  return (
    <PageContainer>
      {notice && <NoticeToast message={notice} />}
      <AppTitle />
      {!hasSensed && (
        <SettingsForm
          isAutoRestartEnabled={isAutoRestartEnabled}
          isAutoStopEnabled={isAutoStopEnabled}
          onAutoRestartChanged={setIsAutoRestartEnabled}
          onAutoStopChanged={setIsAutoStopEnabled}
          isDebugMode={isDebugMode}
          onDebugModeChanged={setIsDebugMode}
        />
      )}
      {hasSensed && <SensingStatus isSensing={isSensing} sampleCount={sampleCount} />}
      {isSensing && <SensingCharts samples={recentSamples} />}
      {hasSensed && isDebugMode && (
        <DebugPanel
          motion={debugMotion}
          isSensing={isSensing}
          onMotionChanged={changeDebugMotion}
          onImpactTriggered={triggerDebugImpact}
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
